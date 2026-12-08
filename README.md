# Mesa de Ayuda TI — HelpDesk Pro

Sistema empresarial de Mesa de Ayuda, Inventario, Activos, Auditoría y Reportes.
Entrada directa al Dashboard, sin inicio de sesión en esta versión.

> **Repositorio:** https://github.com/edaragva/helpdesk_pro
> **Ciudad:** Medellín, Colombia

---

## ¿Qué hace el software?

Centraliza todo el soporte técnico de una empresa en un solo lugar:

- Atender solicitudes con tickets y SLA
- Controlar equipos, inventario y repuestos
- Registrar entregas, devoluciones y bajas
- Dejar constancia formal con actas
- Auditar, registrar hallazgos y hacer seguimiento
- Programar mantenimientos preventivos
- Medir satisfacción y generar reportes

No es un demo. Está pensado para usar en una empresa real, con datos reales y trabajo diario.

---

## Módulos

| Orden | Módulo | Para qué sirve |
| :--- | :--- | :--- |
| 1 | **Dashboard** | Resumen, alertas, gráficos de Tickets, SLA, Satisfacción, Activos, Hallazgos y Mantenimientos. Sin lista de usuarios. |
| 2 | **Tickets** | Crear, asignar, responder, resolver y cerrar solicitudes de soporte. Asignación automática al técnico con menos carga. |
| 3 | **Activos e Inventario** | Un solo módulo unificado. 3 pestañas: Activos Fijos, Stock y Repuestos, Bajas. Control de código, marca, modelo, serial, estado, ubicación y responsable. |
| 4 | **Bajas** | Registrar equipos dados de baja por robo, daño irreparable, obsolescencia o fin de vida útil. |
| 5 | **Asignaciones** | Entrega y devolución de equipos, con estado al entregar y al devolver. |
| 6 | **Actas** | Actas de entrega, baja, mantenimiento, auditoría y cierre de ticket. Estado Firmada / Pendiente. |
| 7 | **Auditorías** | Revisiones internas con alcance, auditor, fechas y calificación. |
| 8 | **Hallazgos** | Problemas encontrados, severidad, causa raíz, acción correctiva, responsable y fecha límite. |
| 9 | **Mantenimientos** | Mantenimiento preventivo programado por equipo, técnico y frecuencia. |
| 10 | **Usuarios** | Lista de personas y departamentos. La gestión se hace en Configuración. |
| 11 | **Satisfacción** | Encuesta de 1 a 5 después de resolver un ticket, con comentario. |
| 12 | **Reportes** | Resumen con gráficos y tabla, con filtros por fecha, departamento y técnico. Exportar a CSV. |
| 13 | **Calendario** | Agenda de tickets, mantenimientos, auditorías y vencimientos. |
| 14 | **Portal** | Autoservicio: crear ticket, consultar estado por código y ver preguntas frecuentes. |
| 15 | **Proveedores** | Datos de proveedores, contrato y calificación. |
| 16 | **Licencias y Contratos** | Control de licencias y contratos con vencimiento, costo y responsable. |
| 17 | **Base de Conocimiento** | Artículos y respuestas frecuentes, con votos de utilidad. |
| 18 | **Configuración** | Datos de empresa, logo por subida de foto, y Gestión de Usuarios con roles. |

---

## Cómo usarlo en el día a día

### Al iniciar el día
1. Entrar directo al **Dashboard**
2. Revisar alertas: SLA en Riesgo, próximos vencimientos, hallazgos críticos y mantenimientos atrasados
3. Revisar **Calendario**

### Para atender un ticket
1. Ir a **Tickets** > **Nuevo**
2. Llenar título, descripción, categoría, prioridad y solicitante
3. Si no se elige técnico, el sistema asigna automáticamente
4. Cambiar estado a **En curso**, luego a **Resuelto** o **Cerrado**
5. Registrar encuesta de satisfacción

### Para entregar un equipo
1. Ir a **Asignaciones** > **Nuevo**
2. Elegir equipo, quién recibe y quién entrega
3. Registrar estado al entregar
4. Generar **Acta** de entrega
5. Al devolver, editar la misma asignación y registrar estado al devolver

### Para auditar
1. Ir a **Auditorías** > **Nuevo**
2. Definir alcance y auditor
3. Registrar **Hallazgos** en su subventana
4. Cerrar con **Acta** de auditoría

---

## ¿Qué es SLA?

**SLA = Acuerdo de Nivel de Servicio / Service Level Agreement.**

Es el compromiso de en cuánto tiempo se debe responder y resolver un ticket.

Ejemplo en este sistema:

| Prioridad | Primera respuesta | Resolución |
| :--- | :--- | :--- |
| Alta | 30 min | 4 horas |
| Media | 2 horas | 8 horas |
| Baja | 4 horas | 24 horas |

Si un ticket está cerca de vencer, aparece como **SLA en Riesgo** en el Dashboard.

---

## Reglas generales de uso

- Todo funciona con **subventanas**: Ver, Nuevo, Editar, Eliminar con confirmación, Guardar, Cancelar
- Los formularios permiten escribir textos largos y números completos sin perder el foco
- **Buscador global** en el encabezado: busca tickets por título y código, activos por código y serial, usuarios por nombre, actas por número y hallazgos por código
- **Exportar a CSV** en cada módulo con los filtros aplicados
- En **Configuración** se editan los datos de empresa. El logo se sube como foto desde el navegador, no por enlace. Si no hay logo, se muestran las iniciales.

---

## Usuarios y roles

La gestión se hace en **Configuración > Gestión de Usuarios**.

| Rol | Puede hacer |
| :--- | :--- |
| **Administrador** | Todo: configurar empresa, gestionar usuarios, ver todos los módulos |
| **Técnico** | Atender tickets, activos, mantenimientos, hallazgos y actas |
| **Usuario** | Crear tickets en Portal y consultar su estado |

> En esta versión la entrada es directa, sin login. Los roles sirven para organizar quién puede hacer qué.

---

## Cómo subir cambios a GitHub

Ya está conectado con este repositorio. Para cada cambio:

```powershell
git add .
git commit -m "Describo qué cambié"
git push
```

Si es la primera vez en un computador nuevo:

```powershell
git clone https://github.com/edaragva/helpdesk_pro.git
cd helpdesk_pro
```

---

## Estado del proyecto

- [x] Dashboard sin usuarios
- [x] Tickets con asignación automática
- [x] Activos e Inventario unificado
- [x] Bajas, Asignaciones y Actas
- [x] Auditorías y Hallazgos
- [x] Mantenimientos y Calendario
- [x] Reportes con gráficos y Exportar a CSV
- [x] Portal de Autoservicio y Base de Conocimiento
- [x] Configuración y Gestión de Usuarios
- [ ] Subir código completo del desarrollo
- [ ] Publicar demo con GitHub Pages / Vercel

---

## Autor

**Edwin Agudelo Vanegas**
Medellín, Colombia
Proyecto de Mesa de Ayuda TI - HelpDesk Pro
