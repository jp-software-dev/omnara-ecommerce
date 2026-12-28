# Documentos Omnara

Espacio con la **documentación del proyecto Omnara**, un marketplace en español e inglés donde venden muchas tiendas bajo un mismo catálogo, carrito y pago. Los documentos siguen el mismo formato que la *Lista de Documentos MediAgenda* (**Informe General del Sistema, Planteamiento del Problema, Especificación de Casos de Uso y Especificación de Requisitos**, complementados con documentos técnicos de **arquitectura, modelo de datos, API, despliegue, pruebas, diseño de interfaz e historial del proyecto**) y añaden un **manual de usuario**.

> Omnara es un proyecto de demostración: ningún producto, precio, pedido ni envío es real. Los datos de ejemplo son ficticios.

**Repositorio:** https://github.com/jp-software-dev/omnara-ecommerce · **Demo:** https://omnara-ecommerce.vercel.app · **Seguimiento:** ramas y *pull requests* en GitHub (sin Trello).

## Lista de Documentos Omnara

| Código | Documento | Para qué sirve |
| --- | --- | --- |
| [OM-IGS-01](OM-IGS-01-Informe-General-del-Sistema.md) | Informe General del Sistema | Visión de conjunto: objetivo, alcance, roles, mapa de navegación, historias de usuario y estado |
| [OM-PP-01](OM-PP-01-Planteamiento-del-Problema.md) | Planteamiento del Problema | Qué problema resuelve y por qué |
| [OM-ECU-01](OM-ECU-01-Casos-de-Uso.md) | Especificación de Casos de Uso del Sistema | Quién hace qué, paso a paso |
| [OM-ERS-01](OM-ERS-01-Requisitos.md) | Especificación de Requisitos | Requisitos funcionales, reglas de negocio, no funcionales y límites |
| [OM-ARQ-01](OM-ARQ-01-Arquitectura.md) | Arquitectura del Sistema | Capas, decisiones y flujos |
| [OM-BD-01](OM-BD-01-Modelo-de-Datos.md) | Modelo de Datos | Tablas, funciones y seguridad por fila |
| [OM-API-01](OM-API-01-Especificacion-de-la-API.md) | Especificación de la API | Rutas HTTP, Server Actions y funciones SQL |
| [OM-DSP-01](OM-DSP-01-Despliegue-y-Operacion.md) | Despliegue y Operación | Instalación, variables, Vercel, tareas programadas y operación |
| [OM-PRU-01](OM-PRU-01-Plan-y-Resultados-de-Pruebas.md) | Plan y Resultados de Pruebas | Estrategia y resultados |
| [OM-UI-01](OM-UI-01-Guia-de-Diseno-de-Interfaz.md) | Guía de Diseño de Interfaz | Diseño editorial y carrusel 3D: color, tipografía, componentes y accesibilidad |
| [OM-HIS-01](OM-HIS-01-Historial-del-Proyecto.md) | Historial del Proyecto | Línea de tiempo, decisiones, cambios frente al borrador y pendientes |
| [OM-MUS-01](OM-MUS-01-Manual-de-Usuario.md) | Manual de Usuario | Cómo usa el sitio quien compra, vende y administra |

## Por dónde empezar

| Si eres… | Lee |
| --- | --- |
| Quien usa el sitio | OM-MUS-01 |
| Quien evalúa el proyecto | OM-IGS-01, OM-PP-01, OM-ERS-01, OM-HIS-01 |
| Quien desarrolla o mantiene | OM-ARQ-01, OM-BD-01, OM-API-01, OM-DSP-01, OM-PRU-01 |

## Documentos anteriores (referencia detallada)

Siguen vigentes como referencia y se revisaron el 07/12/2026; el conjunto OM-* los resume y los ordena.

| Archivo | Contenido |
| --- | --- |
| `DOCUMENTACION_FUNCIONAL.md` | Reglas de negocio por flujo, con más detalle del ciclo del pedido |
| `DOCUMENTACION_TECNICA.md` | Descripción técnica larga: Stripe, motor de envíos, funciones y rendimiento |
| `EVOLUCION_EMPRESA_DIGITAL.md` | Trabajo de la materia sobre la evolución de Mercado Libre |

Los PDF de esos tres archivos se generaron antes de esta revisión y **no están regenerados**; si hay diferencias, manda el Markdown.

## Convenciones

- Códigos `OM-XXX-NN`: `OM` Omnara, tres letras del tipo de documento, número de versión del documento.
- Cuando un documento y el código difieren, **manda el código**; corrige el documento.
- Los diagramas están en Mermaid y se ven en GitHub.
- Los límites declarados (lo que NO hace el sistema) están en OM-ERS-01 §6.
