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

export interface DatosCliente {
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
}

// Lo que se envía en POST /api/pedidos
export interface NuevoPedido {
  cliente: DatosCliente;
  items: { producto_id: number; cantidad: number; talla: string }[];
}

export type EstadoPedido = 'pendiente' | 'enviado' | 'entregado';
export const ESTADOS: EstadoPedido[] = ['pendiente', 'enviado', 'entregado'];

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
  cliente: string;
  email: string;
  prendas?: number;
  telefono?: string;
  direccion_envio?: string;
  detalle?: LineaPedido[];
}

export interface RespuestaLogin {
  token: string;
  usuario: { id: number; nombre: string; rol: string };
}
