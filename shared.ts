export const categories = ["Hardware", "Software", "Red", "Accesos", "Impresoras", "Correo", "Otro"] as const;
export const priorities = ["Alta", "Media", "Baja"] as const;
export const statuses = ["Abierto", "En curso", "Resuelto", "Cerrado"] as const;
export const departments = ["Contabilidad", "Recursos Humanos", "Ventas", "Operaciones", "Gerencia", "Call Center", "Sistemas", "Logística"] as const;
export const equipmentTypes = ["Portátil", "PC Escritorio", "Monitor", "Impresora", "Teléfono IP", "Servidor", "Switch", "Router", "Tablet", "Proyector"] as const;
export const equipmentStatuses = ["Activo", "En Reparación", "En Mantenimiento", "Dado de Baja", "Disponible"] as const;
export const specialties = ["General", "Hardware", "Software", "Redes", "Seguridad", "Impresoras"] as const;
export const maintenanceTypes = ["Limpieza interna", "Actualización de software", "Cambio de disco", "Revisión de red", "Backup", "Revisión de seguridad", "Calibración de impresora"] as const;
export const maintenanceFrequencies = ["Semanal", "Mensual", "Trimestral", "Semestral", "Anual"] as const;
export const maintenanceStatuses = ["Programado", "En Curso", "Completado", "Atrasado", "Cancelado"] as const;
export const accessRoles = ["Administrador", "Técnico", "Solicitante", "Supervisor"] as const;
export const auditModules = ["Tickets", "Usuarios", "Departamentos", "Inventario", "Mantenimiento", "Configuración", "Encuestas", "Respaldo", "Preguntas frecuentes", "Metas"] as const;
export const auditActionTypes = ["Crear", "Editar", "Cambiar estado", "Asignar", "Calificar", "Respaldar", "Restaurar"] as const;
export const notificationTypes = ["Ticket nuevo", "Ticket asignado", "Próximo a vencer", "Vencido", "Comentario nuevo", "Mantenimiento programado"] as const;
export const knowledgeBase = [
  { id: 1, title: "El portátil no enciende", category: "Hardware", excerpt: "Revisa el cargador, prueba otra toma y mantén pulsado el botón 15 segundos antes de abrir un ticket.", body: "Desconecta el cargador y retira periféricos. Mantén pulsado el botón de encendido 15 segundos, vuelve a conectar el cargador y enciende el equipo. Si la luz del cargador no se enciende, prueba otra toma. Si sigue sin encender, abre un ticket con el código del equipo y lo que observas." },
  { id: 2, title: "Olvidé mi contraseña o no puedo iniciar sesión", category: "Accesos", excerpt: "Usa la opción de recuperación y verifica que la tecla de mayúsculas no esté activa.", body: "Verifica que la tecla de mayúsculas esté apagada y que el idioma del teclado sea el correcto. Usa la opción «Olvidé mi contraseña» de la pantalla de inicio. Si la cuenta queda bloqueada, abre un ticket de Accesos con tu nombre y área." },
  { id: 3, title: "La impresora no imprime", category: "Impresoras", excerpt: "Revisa papel, cola de impresión y que la impresora correcta esté seleccionada.", body: "Revisa que la impresora tenga papel y no muestre atasco. Abre la cola de impresión, cancela los trabajos atascados y vuelve a enviar el documento. Asegúrate de elegir la impresora de tu planta. Si el error persiste, anota el mensaje y abre un ticket con el código del equipo." },
  { id: 4, title: "Sin conexión a la red o Wi-Fi", category: "Red", excerpt: "Reconecta la red, prueba otro sitio y anota si afecta a un solo equipo o a toda el área.", body: "Activa y desactiva el Wi-Fi o desconecta y vuelve a conectar el cable de red. Prueba otro sitio web y otro equipo cercano. Si toda el área está sin conexión, abre un ticket de Red con prioridad Alta e indica el área afectada." },
  { id: 5, title: "El correo no sincroniza", category: "Correo", excerpt: "Revisa la conexión, cierra y vuelve a abrir la aplicación y verifica el espacio de la bandeja.", body: "Revisa que tengas conexión y cierra por completo la aplicación de correo antes de abrirla de nuevo. Libera espacio si la bandeja está llena. Si el error menciona la contraseña, actualízala en la aplicación. Si persiste, abre un ticket de Correo con el mensaje exacto." },
  { id: 6, title: "El equipo va muy lento", category: "Software", excerpt: "Cierra programas que no uses, reinicia el equipo y anota qué aplicación se queda congelada.", body: "Cierra las aplicaciones que no estés usando y reinicia el equipo. Anota qué programa se congela, cuándo empezó y si aparece algún mensaje. Si el disco está casi lleno, libera archivos temporales. Si el problema continúa, abre un ticket de Software con esos detalles." },
] as const;
export const faqItems = [
  { id: 1, category: "Accesos", question: "¿Cómo restablezco mi contraseña?", answer: "En la pantalla de inicio elige «Olvidé mi contraseña», escribe tu correo de trabajo y sigue el enlace que recibes. Si tu cuenta quedó bloqueada, abre un ticket de Accesos con tu nombre y área. No compartas tu nueva contraseña con nadie." },
  { id: 2, category: "Red", question: "¿Cómo me conecto a la VPN?", answer: "Abre la aplicación de VPN de la empresa, elige el perfil de trabajo y conéctate con tu usuario y contraseña. Si la conexión se corta, desconéctate, vuelve a conectarte y verifica que no tengas otra VPN activa al mismo tiempo." },
  { id: 3, category: "Red", question: "¿Qué hago si no tengo internet?", answer: "Primero prueba otro sitio y otro equipo cercano: así se sabe si el problema es de tu equipo o de toda el área. Reconecta el cable o el Wi-Fi y reinicia el equipo. Si toda el área está sin conexión, abre un ticket de Red con prioridad Alta e indica el área afectada." },
  { id: 4, category: "Hardware", question: "¿Cómo pido un equipo nuevo?", answer: "Abre un ticket de Hardware y escribe qué equipo necesitas, para quién es, en qué área trabajará y para cuándo lo necesitas. El equipo de TI confirma disponibilidad, te asigna el equipo y te avisa cuándo puedes recogerlo o cuándo queda instalado." },
  { id: 5, category: "Seguridad", question: "¿Cómo reporto un posible virus?", answer: "Desconecta el equipo de la red si es posible, no abras archivos sospechosos ni conectes memorias USB y anota qué mensaje viste y a qué hora. Abre un ticket de Accesos o Software con prioridad Alta y describe lo que ocurrió. El equipo de TI te dirá cuándo puedes volver a usar el equipo." },
  { id: 6, category: "Impresoras", question: "¿Cómo instalo una impresora?", answer: "Conéctate a la red de la oficina, abre la configuración de impresoras y busca la impresora de tu planta por su nombre. Si no aparece, anota el mensaje que muestra el equipo y abre un ticket de Impresoras con el código del equipo y la planta donde estás." },
  { id: 7, category: "Accesos", question: "¿Cómo desbloqueo mi cuenta?", answer: "Espera unos minutos y vuelve a intentarlo con la contraseña correcta, sin repetir intentos fallidos. Si sigue bloqueada, abre un ticket de Accesos con tu nombre, área y la hora aproximada del bloqueo." },
  { id: 8, category: "Correo", question: "¿Por qué no me llega el correo?", answer: "Revisa la carpeta de spam, verifica que tu buzón no esté lleno y comprueba que escribieron bien tu dirección. Cierra y vuelve a abrir la aplicación de correo. Si el problema sigue, abre un ticket de Correo con el remitente y la hora del mensaje que esperas." },
  { id: 9, category: "Software", question: "¿Cómo instalo un programa que necesito para trabajar?", answer: "Revisa si el programa ya está en el centro de software de la empresa. Si no está, abre un ticket de Software con el nombre del programa, la versión que necesitas y para qué lo usarás. TI confirma la licencia y te avisa cuándo queda instalado." },
] as const;
export const faqCategories = ["Todas", "Accesos", "Red", "Hardware", "Seguridad", "Impresoras", "Correo", "Software"] as const;
export const portalGuides = [
  { id: 1, title: "Restablecer tu contraseña", category: "Accesos", minutes: 3, steps: ["En la pantalla de inicio elige «Olvidé mi contraseña».", "Escribe tu correo de trabajo y envía la solicitud.", "Abre el enlace que recibes y crea una contraseña nueva.", "Inicia sesión y verifica que todo funcione."], doc: "Lista de verificación: correo correcto, enlace vigente, contraseña nueva guardada en un lugar seguro." },
  { id: 2, title: "Conectarte a la VPN", category: "Red", minutes: 4, steps: ["Abre la aplicación de VPN de la empresa.", "Elige el perfil de trabajo.", "Conéctate con tu usuario y contraseña.", "Comprueba que puedes abrir una página interna."], doc: "Lista de verificación: sin otra VPN activa, perfil de trabajo elegido, conexión estable." },
  { id: 3, title: "Instalar una impresora", category: "Impresoras", minutes: 5, steps: ["Conéctate a la red de la oficina.", "Abre la configuración de impresoras de tu equipo.", "Busca la impresora de tu planta por su nombre.", "Imprime una página de prueba para confirmar."], doc: "Lista de verificación: planta correcta, impresora con papel, página de prueba impresa." },
  { id: 4, title: "Reportar un posible virus", category: "Seguridad", minutes: 3, steps: ["Desconecta el equipo de la red si puedes hacerlo.", "No abras archivos sospechosos ni conectes memorias USB.", "Anota el mensaje que viste y la hora.", "Abre un ticket con prioridad Alta y describe lo ocurrido."], doc: "Lista de verificación: equipo desconectado, mensaje anotado, ticket abierto con prioridad Alta." },
] as const;
export const assetStatuses = ["Activo", "Disponible", "En Reparación", "En Mantenimiento", "Dado de Baja"] as const;
export const disposalReasons = ["Robo", "Daño irreparable", "Obsolescencia", "Fin de vida útil", "Otro"] as const;
export const assignmentStatuses = ["Entregado", "Devuelto", "En bodega"] as const;
export const minuteTypes = ["Entrega de equipo", "Baja", "Mantenimiento preventivo", "Auditoría", "Cierre de ticket", "Devolución"] as const;
export const minuteStatuses = ["Firmada", "Pendiente"] as const;
export const auditStatuses = ["Programada", "En curso", "Cerrada", "Cancelada"] as const;
export const findingSeverities = ["Crítica", "Alta", "Media", "Baja"] as const;
export const findingStatuses = ["Abierto", "En Proceso", "Cerrado"] as const;
export const supplierStatuses = ["Activo", "Inactivo"] as const;
export const licenseStatuses = ["Vigente", "Por vencer", "Vencida", "Cancelada"] as const;
export const knowledgeStatuses = ["Publicado", "Borrador"] as const;
export const knowledgeCategories = ["Hardware", "Software", "Red", "Accesos", "Impresoras", "Correo", "Seguridad", "General"] as const;
export const categorySpecialties: Record<string, readonly string[]> = {
  Hardware: ["Hardware", "Impresoras"],
  Software: ["Software"],
  Red: ["Redes"],
  Accesos: ["Seguridad"],
  Impresoras: ["Impresoras", "Hardware"],
  Correo: ["Software"],
  Otro: ["General"],
};
