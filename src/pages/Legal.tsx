import { Link, useParams } from 'react-router-dom'

const DOCS: Record<string, { title: string; body: string[] }> = {
  terminos: {
    title: 'Términos de uso',
    body: [
      'NeonWave es una herramienta para crear música con inteligencia artificial. Al usarla aceptas usarla de forma legal y respetuosa.',
      'No uses la app para crear contenido que infrinja derechos de autor, imite la voz de una persona real sin su permiso, incite al odio o a la violencia, o sea ilegal.',
      'Eres responsable del contenido que escribes (descripciones y letras) y de cómo usas las canciones generadas.',
      'El servicio se ofrece tal cual, sin garantías. Podemos cambiarlo o suspenderlo en cualquier momento.',
    ],
  },
  privacidad: {
    title: 'Política de privacidad',
    body: [
      'En modo local, tus canciones y ajustes se guardan solo en tu dispositivo.',
      'Si creas una cuenta, guardamos tu correo y los datos de tus canciones y listas para sincronizarlos entre tus dispositivos. Cada usuario solo puede ver sus propios datos.',
      'Si usas un motor externo, lo que escribes (descripción, estilos y letra) se envía a ese servicio para generar la música.',
      'Puedes borrar tus datos de la nube y de este dispositivo desde Perfil en cualquier momento.',
    ],
  },
  ia: {
    title: 'Aviso sobre contenido generado con IA',
    body: [
      'Las canciones de NeonWave son generadas por inteligencia artificial y pueden contener errores o parecerse sin querer a obras existentes.',
      'Los derechos sobre la música generada dependen del motor que uses y de su licencia. Revisa sus condiciones antes de publicar o monetizar una canción.',
      'Se recomienda indicar públicamente que la música fue creada con IA.',
    ],
  },
}

export default function Legal() {
  const { doc } = useParams()
  const d = DOCS[doc ?? '']
  if (!d) return <section className="page"><p className="empty">Documento no encontrado. <Link to="/settings">Volver</Link></p></section>
  return (
    <section className="page">
      <h1>{d.title}</h1>
      {d.body.map((p, i) => <p key={i} className="legal">{p}</p>)}
      <p className="sub">Texto de ejemplo: antes de lanzar al público, haz que un abogado lo revise y lo adapte a tu país.</p>
      <Link to="/settings">← Volver a Perfil</Link>
    </section>
  )
}
