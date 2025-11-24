import { Component,  effect, inject, resource } from '@angular/core';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { ProductsService } from '@products/service/products.service';
import { firstValueFrom, map } from 'rxjs';
import { PaginationComponent } from "@shared/pagination/pagination.compent";
import { PaginationService } from '@shared/pagination/pagination.service';


@Component({
   selector: 'app-home-page',
   imports: [ProductCardComponent, PaginationComponent],
   templateUrl: './home-page.component.html',
})
export class HomePageComponent {

   productsService = inject(ProductsService);
   paginationService=inject(PaginationService)


   productsResource = resource({
      loader: async () => {
         const page = this.paginationService.currentPage();
         const response = await firstValueFrom(
            this.productsService.getProducts({
               offset: (page - 1) * 9
            })
         );
         return response;
      }
   });

   constructor() {
      // Recarga automática cuando cambia la página
      effect(() => {
         this.paginationService.currentPage();
         this.productsResource.reload();
      });
   }



}