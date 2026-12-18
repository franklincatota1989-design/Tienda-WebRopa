// Tipos de datos que viajan entre Angular y la API

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: string;        // PostgreSQL envía NUMERIC como texto, ej. "14.99"
  stock: number;
  tallas: string;        // ej. "S,M,L,XL"
  imagen_url: string;
  categoria_id: number;
  categoria: string;
}

// Lo que se envía al crear o editar un producto desde el panel
export interface ProductoForm {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  tallas: string;
  imagen_url: string;
  categoria_id: number;
}

// Una línea del carrito (vive solo en el navegador)
export interface ItemCarrito {
  producto_id: number;
  nombre: string;
  precio: number;
  imagen_url: string;
  stock: number;
  talla: string;
  cantidad: number;
}

// Lo que se envía en POST /api/pedidos (cliente con sesión).
// El nombre y el correo salen de la cuenta; aquí solo van los datos de entrega.
export interface NuevoPedido {
  telefono: string;
  direccion: string;
  items: { producto_id: number; cantidad: number; talla: string }[];
}

// Lo que se envía en POST /api/auth/registro
export interface DatosRegistro {
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  password: string;
}

// GET /api/auth/perfil
export interface Perfil {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  rol: 'cliente' | 'admin';
  creado_en?: string;
}

export type EstadoPedido = 'pendiente' | 'enviado' | 'entregado' | 'cancelado';
export const ESTADOS: EstadoPedido[] = ['pendiente', 'enviado', 'entregado', 'cancelado'];

export interface LineaPedido {
  producto_id: number;
  nombre: string;
  imagen_url: string;
  talla: string;
  cantidad: number;
  precio_unitario: string;
  subtotal: string;
}

export interface Pedido {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: string;
  cliente?: string;
  email?: string;
  prendas?: number;
  telefono?: string;
  direccion_envio?: string;
  detalle?: LineaPedido[];
}

// GET /api/pedidos/:id/qr
export interface RespuestaQR {
  pedido_id: number;
  estado: EstadoPedido;
  contenido: string;   // la dirección que va DENTRO del QR
  qr: string;          // imagen en base64: "data:image/png;base64,..."
}

// GET /api/pedidos/verificar/:codigo → lo que ve quien escanea el QR
export interface PedidoVerificado {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: string;
  entregado_en: string | null;
  cliente: string;
  detalle: LineaPedido[];
}

export interface RespuestaLogin {
  token: string;
  usuario: { id: number; nombre: string; email?: string; rol: string };
}
