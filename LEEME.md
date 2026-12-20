# NeonWave — app de música con IA (PWA)

Estructura tipo Suno: Crear (Simple/Personalizado), Biblioteca, Explorar, Listas, página de canción, reproductor y Perfil/Ajustes.
Diseño propio neón anime/gamer. Funciona en celular y computadora (PWA instalable).

## Ejecutar
npm install && npm run dev      # desarrollo
npm run build                   # producción en /dist (sube a cualquier hosting)

## Motores (Perfil > Motor de música)
- Demo: sintetizador integrado, sin servidor.
- Modelo abierto propio: corre server/app.py (MusicGen) o tu ACE-Step con el mismo contrato POST /generate.
- API de terceros: POST /generate -> {id}; GET /status/:id -> {status, audio_url}. Usa una API con licencia oficial y guarda la clave en tu backend.

## Nube y cuentas (Supabase)
1. Aplica server/supabase.sql en tu proyecto de Supabase.
2. Crea un archivo .env con:  VITE_SUPABASE_URL=...  y  VITE_SUPABASE_KEY=<clave publicable>
3. Reconstruye. En Perfil aparece Cuenta y nube (correo y contraseña). Sin .env la app funciona en modo local.

## Android (Capacitor)
npm run build && npx cap sync android && npx cap open android   # abre Android Studio y genera el APK/AAB
Requiere Android Studio (SDK + JDK 17+). El proyecto android/ ya está creado.

## iPhone
- Sin Mac: abre la app web en Safari > Compartir > "Agregar a pantalla de inicio" (PWA con íconos y pantalla completa).
- App nativa: npm run build && npx cap sync ios && npx cap open ios   # requiere Mac con Xcode y cuenta de Apple Developer para publicar

## Motor en la nube (NeonWave Cloud)
Función `neonwave-music` en Supabase: valida sesión, descuenta créditos en el servidor, llama a ElevenLabs Music y guarda el mp3 en el bucket privado `nw-audio`.
Falta solo el secreto `ELEVENLABS_API_KEY` (Supabase → Edge Functions → Secrets). Sin él la función responde 503.
