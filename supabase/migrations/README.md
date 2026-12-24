# Migraciones de la base de datos

SQL de cada cambio de esquema de la base de Omnara, en el orden en que se aplicó.
Aplica los archivos **en orden de nombre** sobre un proyecto de Supabase vacío para reconstruir el esquema.

## Qué hay aquí

| Archivos | Qué son |
| --- | --- |
| `20260805…` – `20260924…` | El **esquema original**, exportado byte por byte del historial de migraciones del proyecto (el hash de cada archivo se comprobó contra el SQL guardado en Supabase): tablas principales, RLS y políticas, funciones auxiliares `private`, el bucket `product-images`, correcciones de pedidos, mensajes de contacto, `admin_list_users`, `businesses`. |
| `20261110…` – `20261112…` | Todo lo agregado en las fases posteriores (subidas y envíos de vendedores, reseñas verificadas, solicitudes de vendedor, devoluciones, moderación, calificaciones, preguntas, llave foránea de vendedor, avisos por correo, direcciones guardadas, límites de contacto, bitácora, solicitudes de datos). |
| `20261224…` | Solo un administrador puede cambiar el rol de un perfil. |

## Qué NO está aquí, a propósito

* **Migraciones de otras aplicaciones.** Este proyecto de Supabase es compartido: además de Omnara (esquema `public`) aloja los esquemas `textiles` y `mediagenda`, y comparten una sola tabla de historial de migraciones. Las suyas (`mediagenda_*`, `textiles_*`, `funciones_admin`, `respaldo_lectura_secuencias`) pertenecen a esos proyectos y no se copian aquí.
* **Datos del catálogo de demostración.** Tres migraciones sembraron unos 50 productos de demostración (`seed_more_products_*`, ~40 KB de `INSERT`) y una política temporal de archivos que se agregó y se quitó (`add_temp_seed_storage_policy`, `drop_temp_seed_storage_policy`, efecto neto nulo). Una base reconstruida empieza con el catálogo vacío; sí se incluyen los dos códigos promocionales de demostración y el almacén por defecto.

## A tener en cuenta

* Los archivos desde `20261110…` se guardaron con sus propias marcas de orden, que **no son idénticas** a los números de versión que registró Supabase al aplicar cada cambio. No uses esta carpeta con `supabase db push` contra el proyecto existente, o intentará volver a aplicar cambios que ya están. Úsala para reconstruir un proyecto nuevo.
* Algunos archivos posteriores dependen de objetos creados por otros anteriores (por ejemplo, la función `private.is_admin()`), así que el orden importa.
* El primer administrador se crea a mano (ver el README principal).
