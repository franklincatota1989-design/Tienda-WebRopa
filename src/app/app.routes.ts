import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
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
  { path: 'checkout', component: Checkout, title: 'Jeymi Store · Finalizar compra' },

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
        path: 'categorias',
        loadComponent: () => import('./pages/admin/admin-categorias/admin-categorias').then(m => m.AdminCategorias),
        title: 'Panel · Categorías',
      },
    ],
  },

  { path: '**', component: NoEncontrado, title: 'Jeymi Store · Página no encontrada' },
];
