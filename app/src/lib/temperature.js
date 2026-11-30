export const PRESETS = Object.freeze([
  Object.freeze({
    id: "carne",
    label: "Carne",
    emoji: "🥩",
    target: 63,
    start: 8,
  }),
  Object.freeze({
    id: "pollo",
    label: "Pollo",
    emoji: "🍗",
    target: 74,
    start: 8,
  }),
  Object.freeze({
    id: "pan",
    label: "Pan",
    emoji: "🍞",
    target: 96,
    start: 22,
  }),
]);

/** El aviso anticipado ("falta poco") sale cuando faltan estos grados para el objetivo. */
export const NEAR_MARGIN_C = 5;

export function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

export function classifyTemperature(temperature, target, tolerance = 0.5) {
  const difference = Number((target - temperature).toFixed(1));

  if (Math.abs(difference) <= tolerance) {
    return {
      key: "ready",
      label: "Está listo",
      remaining: 0,
    };
  }

  if (difference > tolerance) {
    return {
      key: "heating",
      label: "Cocinando",
      remaining: difference,
    };
  }

  return {
    key: "high",
    label: "Por encima",
    remaining: difference,
  };
}

export function progressForTemperature(temperature, start, target) {
  if (start === target) {
    return 100;
  }

  return clamp(((temperature - start) / (target - start)) * 100, 0, 100);
}

export function markerAngleForTemperature(temperature) {
  const normalized = clamp(temperature, 0, 110) / 110;
  return -150 + normalized * 300;
}

export function formatElapsedTime(elapsedMilliseconds) {
  const totalSeconds = Math.max(0, Math.floor(elapsedMilliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function simulatedTemperature(start, target, elapsedMilliseconds) {
  const elapsedSeconds = Math.max(0, elapsedMilliseconds / 1000);
  const progress = 1 - Math.exp(-elapsedSeconds / 19);
  const value = start + (target - start) * progress;
  return Number(Math.min(value, target).toFixed(1));
}

/**
 * Segundos que faltan para llegar al objetivo si la temperatura sigue subiendo
 * al ritmo que tuvo entre dos lecturas ({ at: ms, temperature }).
 * Devuelve null cuando no se puede estimar: lecturas muy juntas, temperatura
 * que no sube o una espera de más de tres horas.
 */
export function secondsToTarget(older, newer, target) {
  const seconds = (newer.at - older.at) / 1000;
  if (!(seconds >= 30)) {
    return null;
  }

  const remaining = target - newer.temperature;
  if (remaining <= 0) {
    return 0;
  }

  const degreesPerSecond = (newer.temperature - older.temperature) / seconds;
  if (!(degreesPerSecond >= 0.003)) {
    return null;
  }

  const estimate = remaining / degreesPerSecond;
  return estimate <= 3 * 3600 ? estimate : null;
}

/** Redondea una estimación a minutos enteros, con un mínimo de 1. */
export function etaMinutes(seconds) {
  return Math.max(1, Math.round(seconds / 60));
}
