"use client";
import { useState, useRef, useCallback } from "react";
import { uploadFile, adminCreateGaleria, adminDeleteGaleria, adminUpdateGaleria } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourGalleryManager({ tourId, galeria = [], token, onUpdate }) {
  const [files, setFiles] = useState([]); // Archivos pendientes de subir
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [draggedImage, setDraggedImage] = useState(null);
  const [editingImage, setEditingImage] = useState(null); // Imagen siendo editada
  const [editForm, setEditForm] = useState({ descripcion: "", categoria: "", orden: 0 });
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // ========================
  // COMPRESIÓN DE IMAGEN
  // ========================
  const compressImage = (file, maxWidth = 1920, quality = 0.8) => {
    return new Promise((resolve) => {
      // Si no es imagen, devolver original
      if (!file.type.startsWith('image/')) {
        resolve(file);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          // Redimensionar si es necesario
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            },
            'image/jpeg',
            quality
          );
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // ========================
  // MANEJO DE ARCHIVOS
  // ========================
  const processFiles = useCallback(async (fileList) => {
    const newFiles = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    
    if (newFiles.length === 0) {
      Swal.fire("Aviso", "Solo se permiten archivos de imagen", "warning");
      return;
    }

    // Crear previews
    const filesWithPreview = await Promise.all(
      newFiles.map(async (file) => {
        const preview = URL.createObjectURL(file);
        const compressed = await compressImage(file);
        return {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          file: compressed,
          originalFile: file,
          preview,
          name: file.name,
          size: file.size,
          compressedSize: compressed.size,
          status: 'pending' // pending, uploading, success, error
        };
      })
    );

    setFiles(prev => [...prev, ...filesWithPreview]);
  }, []);

  const handleFileSelect = (e) => {
    if (e.target.files?.length) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (fileId) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === fileId);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      return prev.filter(f => f.id !== fileId);
    });
  };

  // ========================
  // DRAG & DROP ZONA
  // ========================
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  // ========================
  // SUBIDA MÚLTIPLE EN PARALELO
  // ========================
  const CONCURRENT_UPLOADS = 4; // 4 simultáneas con Flask threaded=True

  // Función para esperar
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const uploadSingleFile = async (fileData) => {
    try {
      // Actualizar estado a "uploading"
      setFiles(prev => prev.map(f => 
        f.id === fileData.id ? { ...f, status: 'uploading' } : f
      ));
      setUploadProgress(prev => ({ ...prev, [fileData.id]: 0 }));

      // Simular progreso
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => ({
          ...prev,
          [fileData.id]: Math.min((prev[fileData.id] || 0) + 15, 90)
        }));
      }, 150);

      // 1. Subir archivo al servidor
      const uploadRes = await uploadFile(fileData.file, `tours/${tourId}`, token);
      const fotoUrl = uploadRes.url;

      // 2. Crear registro en base de datos
      await adminCreateGaleria(tourId, { foto_url: fotoUrl }, token);

      clearInterval(progressInterval);
      setUploadProgress(prev => ({ ...prev, [fileData.id]: 100 }));

      // Actualizar estado a "success"
      setFiles(prev => prev.map(f => 
        f.id === fileData.id ? { ...f, status: 'success' } : f
      ));

      return { success: true, id: fileData.id };
    } catch (error) {
      console.error(`Error subiendo ${fileData.name}:`, error);
      setFiles(prev => prev.map(f => 
        f.id === fileData.id ? { ...f, status: 'error' } : f
      ));
      return { success: false, id: fileData.id };
    }
  };

  const handleUploadAll = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    // Procesar en lotes paralelos
    for (let i = 0; i < pendingFiles.length; i += CONCURRENT_UPLOADS) {
      const batch = pendingFiles.slice(i, i + CONCURRENT_UPLOADS);
      
      // Subir todo el lote en paralelo
      const results = await Promise.all(
        batch.map(fileData => uploadSingleFile(fileData))
      );

      // Contar resultados
      results.forEach(result => {
        if (result.success) successCount++;
        else errorCount++;
      });

      // Pequeño delay entre lotes para no saturar el servidor
      if (i + CONCURRENT_UPLOADS < pendingFiles.length) {
        await delay(300);
      }
    }

    setUploading(false);

    // Limpiar archivos exitosos después de un momento
    setTimeout(() => {
      setFiles(prev => prev.filter(f => f.status !== 'success'));
      setUploadProgress({});
    }, 1500);

    // Refrescar galería
    onUpdate();

    // Mostrar resultado
    if (errorCount === 0) {
      Swal.fire("¡Listo!", `${successCount} foto(s) subida(s) correctamente`, "success");
    } else {
      Swal.fire("Parcial", `${successCount} subidas, ${errorCount} errores`, "warning");
    }
  };

  // ========================
  // ELIMINAR FOTO DE GALERÍA
  // ========================
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar foto?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await adminDeleteGaleria(id, token);
        onUpdate();
        Swal.fire('Eliminada', 'La foto ha sido eliminada', 'success');
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la foto', 'error');
      }
    }
  };

  // ========================
  // EDITAR FOTO DE GALERÍA
  // ========================
  const handleEdit = (img) => {
    setEditingImage(img);
    setEditForm({
      descripcion: img.descripcion || "",
      categoria: img.categoria || "",
      orden: img.orden || 0
    });
  };

  const handleEditCancel = () => {
    setEditingImage(null);
    setEditForm({ descripcion: "", categoria: "", orden: 0 });
  };

  const handleEditSave = async () => {
    if (!editingImage) return;

    setSaving(true);
    try {
      await adminUpdateGaleria(editingImage.id, editForm, token);
      onUpdate();
      setEditingImage(null);
      setEditForm({ descripcion: "", categoria: "", orden: 0 });
      Swal.fire('Guardado', 'La información se actualizó correctamente', 'success');
    } catch (error) {
      console.error('Error actualizando galería:', error);
      Swal.fire('Error', 'No se pudo actualizar la información', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ========================
  // REORDENAR GALERÍA (Drag & Drop)
  // ========================
  const handleImageDragStart = (e, img) => {
    setDraggedImage(img);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleImageDragOver = (e, targetImg) => {
    e.preventDefault();
    if (!draggedImage || draggedImage.id === targetImg.id) return;
  };

  const handleImageDrop = async (e, targetImg) => {
    e.preventDefault();
    if (!draggedImage || draggedImage.id === targetImg.id) return;

    const currentIndex = galeria.findIndex(g => g.id === draggedImage.id);
    const targetIndex = galeria.findIndex(g => g.id === targetImg.id);

    // Crear nuevo orden
    const newGaleria = [...galeria];
    newGaleria.splice(currentIndex, 1);
    newGaleria.splice(targetIndex, 0, draggedImage);

    // Actualizar orden en backend (si tienes el endpoint)
    try {
      const newOrder = newGaleria.map((img, idx) => ({ id: img.id, orden: idx }));
      // Descomentar si tienes el endpoint:
      // await adminUpdateGaleriaOrden(tourId, newOrder, token);
      onUpdate();
    } catch (error) {
      console.error('Error reordenando:', error);
    }

    setDraggedImage(null);
  };

  // ========================
  // FORMATEAR TAMAÑO
  // ========================
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // ========================
  // RENDER
  // ========================
  return (
    <div>
      {/* ===== ZONA DE SUBIDA ===== */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          ...dropZoneStyle,
          borderColor: isDragging ? '#C1A919' : '#ccc',
          background: isDragging ? 'rgba(193, 169, 25, 0.1)' : '#fafafa',
          transform: isDragging ? 'scale(1.01)' : 'scale(1)',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📷</div>
          <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#333', margin: '0 0 5px 0' }}>
            Arrastra tus fotos aquí
          </p>
          <p style={{ fontSize: '0.9rem', color: '#666', margin: 0 }}>
            o haz clic para seleccionar múltiples archivos
          </p>
          <p style={{ fontSize: '0.8rem', color: '#999', marginTop: '10px' }}>
            Formatos: JPG, PNG, WEBP • Se comprimirán automáticamente
          </p>
        </div>
      </div>

      {/* ===== ARCHIVOS PENDIENTES ===== */}
      {files.length > 0 && (
        <div style={{ marginTop: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h4 style={{ margin: 0, color: '#333' }}>
              📁 Archivos seleccionados ({files.length})
            </h4>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setFiles([])}
                disabled={uploading}
                style={btnSecondaryStyle}
              >
                Limpiar todo
              </button>
              <button
                onClick={handleUploadAll}
                disabled={uploading || files.every(f => f.status !== 'pending')}
                style={{
                  ...btnPrimaryStyle,
                  opacity: uploading ? 0.7 : 1,
                }}
              >
                {uploading ? '⏳ Subiendo...' : `🚀 Subir ${files.filter(f => f.status === 'pending').length} foto(s)`}
              </button>
            </div>
          </div>

          <div style={pendingGridStyle}>
            {files.map((fileData) => (
              <div key={fileData.id} style={pendingItemStyle}>
                {/* Preview */}
                <div style={{ position: 'relative' }}>
                  <img
                    src={fileData.preview}
                    alt={fileData.name}
                    style={pendingImageStyle}
                  />
                  
                  {/* Status overlay */}
                  {fileData.status === 'uploading' && (
                    <div style={overlayStyle}>
                      <div style={progressBarContainer}>
                        <div style={{
                          ...progressBarFill,
                          width: `${uploadProgress[fileData.id] || 0}%`
                        }} />
                      </div>
                      <span style={{ color: 'white', fontSize: '0.8rem' }}>
                        {uploadProgress[fileData.id] || 0}%
                      </span>
                    </div>
                  )}
                  
                  {fileData.status === 'success' && (
                    <div style={{ ...overlayStyle, background: 'rgba(40, 167, 69, 0.9)' }}>
                      <span style={{ fontSize: '2rem' }}>✅</span>
                    </div>
                  )}
                  
                  {fileData.status === 'error' && (
                    <div style={{ ...overlayStyle, background: 'rgba(220, 53, 69, 0.9)' }}>
                      <span style={{ fontSize: '2rem' }}>❌</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ padding: '8px' }}>
                  <p style={{ margin: '0 0 3px 0', fontSize: '0.75rem', color: '#333', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {fileData.name}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.7rem', color: '#888' }}>
                    {formatSize(fileData.originalFile.size)} → {formatSize(fileData.compressedSize)}
                    {fileData.compressedSize < fileData.originalFile.size && (
                      <span style={{ color: '#28a745', marginLeft: '5px' }}>
                        (-{Math.round((1 - fileData.compressedSize / fileData.originalFile.size) * 100)}%)
                      </span>
                    )}
                  </p>
                </div>

                {/* Botón eliminar */}
                {fileData.status === 'pending' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(fileData.id); }}
                    style={removeButtonStyle}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== GALERÍA ACTUAL ===== */}
      <div style={{ marginTop: '40px' }}>
        <h4 style={{ marginBottom: '20px', color: '#333', borderBottom: '2px solid #C1A919', paddingBottom: '10px' }}>
          🖼️ Galería del Tour ({galeria.length} fotos)
        </h4>
        
        {galeria.length === 0 ? (
          <div style={emptyGalleryStyle}>
            <span style={{ fontSize: '3rem', marginBottom: '10px' }}>🏜️</span>
            <p>No hay fotos en la galería todavía</p>
            <p style={{ fontSize: '0.85rem', color: '#999' }}>Sube algunas fotos para mostrar tu tour</p>
          </div>
        ) : (
          <div style={galleryGridStyle}>
            {galeria.map((img, index) => (
              <div
                key={img.id}
                draggable
                onDragStart={(e) => handleImageDragStart(e, img)}
                onDragOver={(e) => handleImageDragOver(e, img)}
                onDrop={(e) => handleImageDrop(e, img)}
                style={{
                  ...galleryItemStyle,
                  opacity: draggedImage?.id === img.id ? 0.5 : 1,
                }}
              >
                {/* Badge de orden */}
                <div style={orderBadgeStyle}>{index + 1}</div>
                
                {/* Imagen */}
                <img
                  src={`${API_URL}${img.foto_url}`}
                  alt={`Galeria ${index + 1}`}
                  style={galleryImageStyle}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x200?text=Error';
                  }}
                />
                
                {/* Descripción si existe */}
                {img.descripcion && (
                  <div style={descriptionBadgeStyle}>
                    {img.descripcion.length > 30 ? img.descripcion.substring(0, 30) + '...' : img.descripcion}
                  </div>
                )}

                {/* Overlay con acciones */}
                <div style={galleryOverlayStyle} className="gallery-overlay">
                  <button
                    onClick={() => window.open(`${API_URL}${img.foto_url}`, '_blank')}
                    style={galleryActionBtn}
                    title="Ver tamaño completo"
                  >
                    🔍
                  </button>
                  <button
                    onClick={() => handleEdit(img)}
                    style={{ ...galleryActionBtn, background: '#17a2b8' }}
                    title="Editar descripción"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(img.id)}
                    style={{ ...galleryActionBtn, background: '#dc3545' }}
                    title="Eliminar"
                  >
                    🗑️
                  </button>
                </div>

                {/* Drag handle */}
                <div style={dragHandleStyle} title="Arrastra para reordenar">
                  ⋮⋮
                </div>
              </div>
            ))}
          </div>
        )}
        
        <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '15px', textAlign: 'center' }}>
          💡 Tip: Arrastra las fotos para cambiar su orden
        </p>
      </div>

      {/* ===== ESTILOS CSS PARA HOVER ===== */}
      <style jsx global>{`
        .gallery-overlay {
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        div:hover > .gallery-overlay {
          opacity: 1;
        }
      `}</style>

      {/* ===== MODAL DE EDICIÓN ===== */}
      {editingImage && (
        <div style={modalOverlayStyle} onClick={handleEditCancel}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <h3 style={{ margin: 0, color: '#333' }}>✏️ Editar Foto</h3>
              <button onClick={handleEditCancel} style={modalCloseBtn}>✕</button>
            </div>

            {/* Preview de la imagen */}
            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
              <img
                src={`${API_URL}${editingImage.foto_url}`}
                alt="Preview"
                style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '10px', objectFit: 'cover' }}
              />
            </div>

            {/* Formulario */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={modalLabelStyle}>Descripción</label>
                <textarea
                  value={editForm.descripcion}
                  onChange={(e) => setEditForm(prev => ({ ...prev, descripcion: e.target.value }))}
                  placeholder="Describe esta foto..."
                  rows={3}
                  style={modalTextareaStyle}
                />
              </div>

              <div>
                <label style={modalLabelStyle}>Categoría</label>
                <select
                  value={editForm.categoria}
                  onChange={(e) => setEditForm(prev => ({ ...prev, categoria: e.target.value }))}
                  style={modalInputStyle}
                >
                  <option value="">Sin categoría</option>
                  <option value="paisajes">🏞️ Paisajes</option>
                  <option value="fauna">🦜 Fauna</option>
                  <option value="flora">🌺 Flora</option>
                  <option value="cultura">🎭 Cultura</option>
                  <option value="actividades">🥾 Actividades</option>
                  <option value="hospedaje">🏨 Hospedaje</option>
                  <option value="gastronomia">🍽️ Gastronomía</option>
                </select>
              </div>

              <div>
                <label style={modalLabelStyle}>Orden</label>
                <input
                  type="number"
                  min="0"
                  value={editForm.orden}
                  onChange={(e) => setEditForm(prev => ({ ...prev, orden: parseInt(e.target.value) || 0 }))}
                  style={modalInputStyle}
                />
                <small style={{ color: '#888', fontSize: '0.8rem' }}>Las fotos con menor número aparecen primero</small>
              </div>
            </div>

            {/* Botones */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
              <button onClick={handleEditCancel} style={btnSecondaryStyle} disabled={saving}>
                Cancelar
              </button>
              <button onClick={handleEditSave} style={btnPrimaryStyle} disabled={saving}>
                {saving ? '⏳ Guardando...' : '💾 Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ========================
// ESTILOS
// ========================
const dropZoneStyle = {
  border: '3px dashed #ccc',
  borderRadius: '15px',
  padding: '40px 20px',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
};

const pendingGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
  gap: '15px',
};

const pendingItemStyle = {
  position: 'relative',
  background: 'white',
  borderRadius: '10px',
  overflow: 'hidden',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
};

const pendingImageStyle = {
  width: '100%',
  height: '100px',
  objectFit: 'cover',
  display: 'block',
};

const overlayStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.7)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
};

const progressBarContainer = {
  width: '80%',
  height: '6px',
  background: 'rgba(255,255,255,0.3)',
  borderRadius: '3px',
  overflow: 'hidden',
};

const progressBarFill = {
  height: '100%',
  background: '#C1A919',
  transition: 'width 0.3s ease',
};

const removeButtonStyle = {
  position: 'absolute',
  top: '5px',
  right: '5px',
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  background: 'rgba(220, 53, 69, 0.9)',
  color: 'white',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  fontWeight: 'bold',
};

const btnPrimaryStyle = {
  background: '#C1A919',
  color: 'white',
  border: 'none',
  padding: '12px 25px',
  borderRadius: '25px',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: '0.95rem',
  boxShadow: '0 3px 10px rgba(193, 169, 25, 0.3)',
  transition: 'all 0.3s ease',
};

const btnSecondaryStyle = {
  background: 'white',
  color: '#666',
  border: '1px solid #ddd',
  padding: '10px 20px',
  borderRadius: '25px',
  cursor: 'pointer',
  fontWeight: '500',
  fontSize: '0.9rem',
};

const emptyGalleryStyle = {
  textAlign: 'center',
  padding: '60px 20px',
  background: '#f9f9f9',
  borderRadius: '15px',
  border: '2px dashed #ddd',
};

const galleryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
  gap: '20px',
};

const galleryItemStyle = {
  position: 'relative',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  cursor: 'grab',
  transition: 'all 0.3s ease',
};

const galleryImageStyle = {
  width: '100%',
  height: '150px',
  objectFit: 'cover',
  display: 'block',
};

const orderBadgeStyle = {
  position: 'absolute',
  top: '8px',
  left: '8px',
  background: '#C1A919',
  color: 'white',
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 'bold',
  fontSize: '0.85rem',
  zIndex: 2,
};

const galleryOverlayStyle = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
  padding: '30px 10px 10px',
  display: 'flex',
  justifyContent: 'center',
  gap: '10px',
};

const galleryActionBtn = {
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  background: '#C1A919',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1rem',
  transition: 'transform 0.2s ease',
};

const dragHandleStyle = {
  position: 'absolute',
  top: '8px',
  right: '8px',
  background: 'rgba(255,255,255,0.9)',
  color: '#666',
  padding: '4px 6px',
  borderRadius: '4px',
  fontSize: '0.8rem',
  cursor: 'grab',
  letterSpacing: '2px',
};

const descriptionBadgeStyle = {
  position: 'absolute',
  bottom: '50px',
  left: '8px',
  right: '8px',
  background: 'rgba(0,0,0,0.7)',
  color: 'white',
  padding: '6px 10px',
  borderRadius: '6px',
  fontSize: '0.75rem',
  lineHeight: '1.3',
  zIndex: 1,
};

// Modal styles
const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '20px',
};

const modalContentStyle = {
  background: 'white',
  borderRadius: '16px',
  padding: '25px',
  maxWidth: '500px',
  width: '100%',
  maxHeight: '90vh',
  overflowY: 'auto',
  boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
};

const modalHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
  paddingBottom: '15px',
  borderBottom: '2px solid #C1A919',
};

const modalCloseBtn = {
  background: 'none',
  border: 'none',
  fontSize: '1.5rem',
  cursor: 'pointer',
  color: '#888',
  padding: '5px',
  lineHeight: 1,
};

const modalLabelStyle = {
  display: 'block',
  marginBottom: '6px',
  fontWeight: '600',
  color: '#333',
  fontSize: '0.9rem',
};

const modalInputStyle = {
  width: '100%',
  padding: '12px 15px',
  borderRadius: '10px',
  border: '1px solid #ddd',
  fontSize: '1rem',
  outline: 'none',
  transition: 'border-color 0.3s',
};

const modalTextareaStyle = {
  width: '100%',
  padding: '12px 15px',
  borderRadius: '10px',
  border: '1px solid #ddd',
  fontSize: '1rem',
  outline: 'none',
  resize: 'vertical',
  fontFamily: 'inherit',
};