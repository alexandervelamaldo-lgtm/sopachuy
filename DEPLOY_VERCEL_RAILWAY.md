# 🚀 Deploy a Vercel + Railway

## 📋 Requisitos Previos
- Cuenta en GitHub
- Cuenta en Vercel (https://vercel.com)
- Cuenta en Railway (https://railway.app)

---

## PASO 1: Subir a GitHub

1. Crea un repositorio en GitHub (público o privado)
2. Sube tu código:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

---

## PASO 2: Deploy del Backend en Railway

1. Ve a https://railway.app y haz login con GitHub
2. Click en "New Project" → "Deploy from GitHub repo"
3. Selecciona tu repositorio
4. Railway detectará automáticamente el backend

### Configuración:

**Root Directory:** `backend`

**Variables de Entorno:**
```
NODE_ENV=production
PORT=3001
JWT_SECRET=tu_secreto_super_seguro_cambialo_123
JWT_REFRESH_SECRET=otro_secreto_diferente_456
```

5. Click en "Deploy"
6. Railway te dará una URL como: `https://tu-app.up.railway.app`

---

## PASO 3: Deploy del Frontend en Vercel

1. Ve a https://vercel.com y haz login con GitHub
2. Click en "Add New" → "Project"
3. Importa tu repositorio de GitHub
4. Vercel detectará que es un proyecto Vite

### Configuración:

**Framework Preset:** Vite
**Root Directory:** `./` (raíz del proyecto)
**Build Command:** `npm run build`
**Output Directory:** `dist`

**Variables de Entorno:**
```
VITE_API_URL=https://tu-app.up.railway.app/api
```
*(Reemplaza con la URL que te dio Railway)*

5. Click en "Deploy"
6. Vercel te dará una URL como: `https://tu-app.vercel.app`

---

## PASO 4: Configurar CORS en el Backend

Edita `backend/server.js` y agrega tu dominio de Vercel:

```javascript
const corsOptions = {
  origin: [
    'http://localhost:5173',
    'https://tu-app.vercel.app'  // ← Agrega tu URL de Vercel
  ],
  credentials: true
};
```

Haz commit y push:
```bash
git add .
git commit -m "Add Vercel domain to CORS"
git push
```

Railway se actualizará automáticamente.

---

## ✅ Listo!

Tu app estará disponible en:
- **Frontend:** https://tu-app.vercel.app
- **Backend:** https://tu-app.up.railway.app

### Ventajas:
- ✅ No se duerme
- ✅ Deploy automático con cada push a GitHub
- ✅ SSL/HTTPS gratis
- ✅ $5/mes gratis en Railway (suficiente para proyectos pequeños)
- ✅ Frontend ilimitado en Vercel

---

## 🔧 Comandos Útiles

### Ver logs del backend:
En Railway → Tu proyecto → View Logs

### Actualizar la app:
```bash
git add .
git commit -m "Actualización"
git push
```
Se desplegará automáticamente en ambos servicios.

---

## ⚠️ Notas Importantes

1. **Base de datos SQLite:** Railway soporta SQLite con volúmenes persistentes, pero debes configurarlo:
   - En Railway → Tu servicio → Settings → Volumes
   - Agrega un volumen montado en `/app/data`
   - Actualiza la ruta de la BD en `backend/config/database.js`

2. **Cambiar contraseñas:** Antes de producción, cambia todas las contraseñas de prueba.

3. **Dominio personalizado:** Puedes agregar tu propio dominio en Vercel (Settings → Domains)
