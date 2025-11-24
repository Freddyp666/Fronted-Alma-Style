import { Component, effect, inject, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '@products/service/products.service';
import { catchError, firstValueFrom, map, of, switchMap, tap } from 'rxjs';
import { ProductDetailsComponent } from "./product-details/product-details.component";

@Component({
   selector: 'app-product-admin-page',
   imports: [ProductDetailsComponent],
   templateUrl: './product-admin-page.component.html',
})
export class ProductAdminPageComponent {


   activateRoute = inject(ActivatedRoute);
   router = inject(Router);
   productService = inject(ProductsService)

   // status to load
   isLoading = signal(false);

   //Convert an observable to a signal using toSignal
   productAdminResource = toSignal(

      //We observe the route parameters (/products/:id)
      this.activateRoute.params.pipe(

         //ever time the parameters change, we activate the loading(true)
         tap(() => {
            this.isLoading.set(true);
         }),

         //switchMap allows us to make a request for each ID change
         switchMap(params => {

            //we extract the ID of the parameters
            const id = params['id'];

            //If there is no ID, we stop loading and returns null
            if (!id) {
               this.isLoading.set(false);
               return of(null);//Observable that emits null
            }

            //if there an ID, we call the service to get the product
            return this.productService.getProductById(id).pipe(

               //When observable responds, we turn off the loading
               tap(() => this.isLoading.set(false)),
               
               //add catchError to redirect if it fails
               catchError(err=>{
                  this.router.navigate(['/admin/produts'],{queryParams:{error:'not-found'}});
                  return of(null);
               })
            );

         })
      )
   );


}
