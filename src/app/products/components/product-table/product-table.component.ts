import { Component, inject, input, output, signal } from '@angular/core';
import { Product } from '@products/interfaces/product.interface';
import { ProductImagePipe } from "../../pipes/product-image.pipe";
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ProductsService } from '@products/service/products.service';

@Component({
   selector: 'product-table',
   imports: [ProductImagePipe, RouterLink, CurrencyPipe],
   templateUrl: './product-table.component.html',
})
export class ProductTableComponent {

   products = input.required<Product[]>();

   deleteModalOpen = signal(false);
   selectedProductId = signal<string | null>(null);
   productService = inject(ProductsService);
   productDeleted = output<string>();

   openDeleteModal(id: string) {
      this.selectedProductId.set(id);
      this.deleteModalOpen.set(true)
   }


   closeDeleteModal() {
      this.deleteModalOpen.set(false);
      this.selectedProductId.set(null);
   }


   deleteProductId() {
      const id = this.selectedProductId();
      if (!id) return;

      this.productService.deleteProduct(id).subscribe({
         next: () => {
            // 🔥 1. Actualizar la lista local sin el producto eliminado
            this.productDeleted.emit(id);   // 🔥 avisamos al padre
            this.closeDeleteModal();

            // 🔥 2. Cerrar el modal
            this.closeDeleteModal();
         },
         error: (error) => console.error(error)
      })
   }
}
