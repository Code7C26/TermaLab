-- Aviso anticipado: cuándo la cocción entró en los últimos grados antes del
-- objetivo (ver NEAR_MARGIN_C). Sirve para mandar un solo "falta poco" por cocción.
ALTER TABLE devices ADD COLUMN near_at INTEGER;
