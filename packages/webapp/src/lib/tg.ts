export function getTelegram() {
  // @ts-ignore
  return typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
}

export function getInitData() {
  const tg = getTelegram();
  return tg?.initData ?? "";
}

export function startParam() {
  const tg = getTelegram();
  // older clients: initDataUnsafe.start_param
  return tg?.initDataUnsafe?.start_param ?? "";
}
