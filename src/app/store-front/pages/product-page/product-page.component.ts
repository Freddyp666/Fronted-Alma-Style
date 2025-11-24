import { Component, inject, resource } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '@products/service/products.service';
import { firstValueFrom } from 'rxjs';
import { ProductCarouselComponent } from "@products/components/product-carousel/product-carousel.component";

@Component({
   selector: 'app-product-page',
   imports: [ProductCarouselComponent],
   templateUrl: './product-page.component.html',
})
export class ProductPageComponent {

   activateRoute = inject(ActivatedRoute);
   productService = inject(ProductsService);

   productIdSlug = this.activateRoute.snapshot.params['idSlug']


   productResource = resource({
      loader: () => firstValueFrom(this.productService.getProductByIdSlug(this.productIdSlug))
   });




}
