-- El proyecto real ya tenía estas extensiones; una base nueva no. La CI copia este archivo
-- delante de las migraciones.
create extension if not exists pg_cron;
create extension if not exists pg_net;
