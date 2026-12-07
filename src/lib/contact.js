const fallbackWhatsAppNumber = '639636139556'

export const getWhatsAppUrl = (message = '', overrideNumber = '') => {
  const number = String(overrideNumber || import.meta.env.VITE_WHATSAPP_NUMBER || fallbackWhatsAppNumber)
    .replace(/\D/g, '')

  const url = `https://wa.me/${number}`
  return message ? `${url}?text=${encodeURIComponent(message)}` : url
}
