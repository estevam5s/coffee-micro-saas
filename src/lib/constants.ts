export const APP = {
  name: "Côra",
  fullName: "Côra · Café SaaS",
  tagline: "O sistema de gestão para cafeterias que pensa como você.",
  description:
    "Plataforma completa para cafeterias, coffee shops e franquias: PDV, cardápio, mesas, estoque, delivery, financeiro e IA — tudo num só lugar.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://coffee-micro-saas.vercel.app",
  email: "contato@estevamsouza.com.br",
} as const;

export type PlanSlug = "free" | "starter" | "professional" | "business" | "enterprise" | "franquia";

export const PLAN_RANK: Record<PlanSlug, number> = {
  free: 0, starter: 1, professional: 2, business: 3, franquia: 4, enterprise: 5,
};

export type PlanLimits = {
  units: number; // -1 = ilimitado
  users: number;
  products: number;
  orders_month: number;
  ai_actions: number;
};

export const ORDER_CHANNELS = [
  { id: "balcao", label: "Balcão", icon: "Store" },
  { id: "mesa", label: "Mesa", icon: "Armchair" },
  { id: "delivery", label: "Delivery", icon: "Bike" },
  { id: "retirada", label: "Retirada", icon: "ShoppingBag" },
  { id: "drive", label: "Drive-thru", icon: "Car" },
  { id: "qrcode", label: "QR Code", icon: "QrCode" },
  { id: "online", label: "Online", icon: "Globe" },
] as const;

export const ORDER_STATUS = [
  { id: "novo", label: "Novo", color: "#a4633a" },
  { id: "preparo", label: "Em preparo", color: "#c2a36b" },
  { id: "pronto", label: "Pronto", color: "#2f7d54" },
  { id: "entregue", label: "Entregue", color: "#5a6b5f" },
  { id: "cancelado", label: "Cancelado", color: "#c0392b" },
] as const;

export type OrderStatus = (typeof ORDER_STATUS)[number]["id"];
export type OrderChannel = (typeof ORDER_CHANNELS)[number]["id"];

export const PAYMENT_METHODS = [
  { id: "dinheiro", label: "Dinheiro" },
  { id: "pix", label: "PIX" },
  { id: "credito", label: "Cartão de crédito" },
  { id: "debito", label: "Cartão de débito" },
  { id: "voucher", label: "Voucher" },
  { id: "cashback", label: "Cashback" },
] as const;
