import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { clienteGuard } from './guards/cliente-guard';
import { Catalogo } from './pages/catalogo/catalogo';
import { ProductoDetalle } from './pages/producto-detalle/producto-detalle';
import { Carrito } from './pages/carrito/carrito';
import { Checkout } from './pages/checkout/checkout';
import { NoEncontrado } from './pages/no-encontrado/no-encontrado';

export const routes: Routes = [
  // Tienda para el cliente
  { path: '', component: Catalogo, title: 'Jeymi Store · Catálogo' },
  { path: 'producto/:id', component: ProductoDetalle, title: 'Jeymi Store · Producto' },
  { path: 'carrito', component: Carrito, title: 'Jeymi Store · Carrito' },
    { path: 'checkout', component: Checkout, canActivate: [clienteGuard], title: 'Jeymi Store · Finalizar compra' },

  // Cuenta del cliente: ingresar / registrarse y ver sus pedidos
  {
    path: 'ingresar',
    loadComponent: () => import('./pages/cuenta/acceso/acceso').then(m => m.Acceso),
    title: 'Jeymi Store · Ingresar o crear cuenta',
  },
    {
    path: 'mi-cuenta',
    canActivate: [clienteGuard],
    loadComponent: () => import('./pages/cuenta/mi-cuenta/mi-cuenta').then(m => m.MiCuenta),
    title: 'Jeymi Store · Mi cuenta',
  },
    {
    path: 'mis-pedidos',
    canActivate: [clienteGuard],
    loadComponent: () => import('./pages/cuenta/mis-pedidos/mis-pedidos').then(m => m.MisPedidos),
    title: 'Jeymi Store · Mis pedidos',
  },
    {
    path: 'verificar/:codigo',
    loadComponent: () => import('./pages/verificar/verificar').then(m => m.Verificar),
    title: 'Jeymi Store · Verificar pedido',
  },
  {
    path: 'recuperar',
    loadComponent: () => import('./pages/cuenta/recuperar/recuperar').then(m => m.Recuperar),
    title: 'Jeymi Store · Recuperar clave',
  },
  {
    path: 'restablecer',
    loadComponent: () => import('./pages/cuenta/restablecer/restablecer').then(m => m.Restablecer),
    title: 'Jeymi Store · Crear clave nueva',
  },

  // Panel de administración (se carga solo cuando se necesita: lazy loading)
  {
    path: 'admin/login',
    loadComponent: () => import('./pages/admin/login/login').then(m => m.Login),
    title: 'Jeymi Store · Ingreso administrador',
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin/panel/panel').then(m => m.Panel),
    children: [
      { path: '', redirectTo: 'pedidos', pathMatch: 'full' },
      {
        path: 'pedidos',
        loadComponent: () => import('./pages/admin/admin-pedidos/admin-pedidos').then(m => m.AdminPedidos),
        title: 'Panel · Pedidos',
      },
      {
        path: 'productos',
        loadComponent: () => import('./pages/admin/admin-productos/admin-productos').then(m => m.AdminProductos),
        title: 'Panel · Productos',
      },
            {
        path: 'entregar',
        loadComponent: () => import('./pages/admin/admin-entregar/admin-entregar').then(m => m.AdminEntregar),
        title: 'Panel · Entregar',
      },
      {
        path: 'categorias',
        loadComponent: () => import('./pages/admin/admin-categorias/admin-categorias').then(m => m.AdminCategorias),
        title: 'Panel · Categorías',
      },
    ],
  },

  { path: '**', component: NoEncontrado, title: 'Jeymi Store · Página no encontrada' },
];
