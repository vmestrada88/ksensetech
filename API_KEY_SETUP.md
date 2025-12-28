# 🔑 CONFIGURACIÓN DE API KEY

**IMPORTANTE**: Debes reemplazar `ak_your_api_key_here` con tu API key real.

## Cómo obtener tu API key:

1. Visita la página del Healthcare API Assessment
2. Tu API key se generará automáticamente al cargar la página
3. Debe tener el formato: `ak_...`

## Configuración:

Edita el archivo `.env` y reemplaza el valor:

```env
VITE_API_KEY=ak_tu_api_key_real_aqui
```

⚠️ **Nota**: Después de editar `.env`, debes **reiniciar el servidor de desarrollo** para que los cambios surtan efecto:

```bash
# Detén el servidor (Ctrl+C en la terminal)
# Luego ejecuta de nuevo:
npm run dev
```

## Verificación:

La aplicación cargará automáticamente los pacientes al iniciar si el API key es válido.

Si ves un error 401, verifica que:
- ✅ El API key está en formato `ak_...`
- ✅ Has reiniciado el servidor después de editar `.env`
- ✅ El API key es válido y está activo
