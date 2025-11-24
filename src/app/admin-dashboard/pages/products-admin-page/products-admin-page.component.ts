import { Component, effect, inject, resource, signal } from '@angular/core';
import { ProductTableComponent } from "@products/components/product-table/product-table.component";
import { ProductsService } from '@products/service/products.service';
import { PaginationService } from '@shared/pagination/pagination.service';
import { firstValueFrom } from 'rxjs';
import { PaginationComponent } from "@shared/pagination/pagination.compent";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-products-admin-page',
  imports: [ProductTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
})
export class ProductsAdminPageComponent {


  productsService = inject(ProductsService);
  paginationService = inject(PaginationService);
  productsPerPage = signal(10);
  // 🔥 Lista independiente y editable
  localProducts = signal<any[]>([]);


  productsResource = resource({
    loader: async () => {
      const page = this.paginationService.currentPage();
      const perPage = this.productsPerPage()
      const response = await firstValueFrom(
        this.productsService.getProducts({
          offset: (page - 1) * 9,
          limit: perPage
        })
      );
      this.localProducts.set(response.products);
      return response;
    }
  });

  constructor() {
    // Recarga automática cuando cambia la página
    effect(() => {
      this.paginationService.currentPage();
      this.productsResource.reload();
      this.productsPerPage()
    });
  }

  removeProduct(productId: string) {
    const data = this.productsResource.value();
    if (!data) return;

    // Nuevo arreglo sin el producto eliminado
    const newProducts = data.products.filter(p => p.id !== productId);

    // 1️⃣ Actualizar el recurso (para el count)
    this.productsResource.set({
      ...data,
      products: newProducts,
      count: data.count - 1
    });

    // 2️⃣ Actualizar la tabla (que usa localProducts)
    this.localProducts.set(newProducts);
  }



}
