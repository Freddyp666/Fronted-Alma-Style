import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Product } from '@products/interfaces/product.interface';
import { ProductCarouselComponent } from "@products/components/product-carousel/product-carousel.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabelComponent } from "@shared/form-error-label/form-error-label.component";
import { ProductsService } from '@products/service/products.service';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';


@Component({
   selector: 'product-details',
   imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabelComponent, RouterLink],
   templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit {

   product = input.required<Product>();
   productService = inject(ProductsService);
   router = inject(Router);
   wasSaved = signal(false);

   imagesFileList: FileList | undefined = undefined;
   tempImages = signal<string[]>([]);


   fb = inject(FormBuilder);

   productForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
      price: ['', [Validators.required, Validators.min(0)]],
      stock: ['', [Validators.required, Validators.min(0)]],
      tags: [''],
      sizes: [['']],
      images: [[]],
      gender: ['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]

   })


   sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

   ngOnInit(): void {
      this.setFormValue(this.product())
   }

   setFormValue(formLike: Partial<Product>) {
      //this.productForm.patchValue(this.product() as any)
      this.productForm.reset(formLike as any)
      this.productForm.patchValue({ tags: formLike.tags?.join(',') })
   }

   async onSubmit() {
      const isValid = this.productForm.valid

      //Show error in the form
      this.productForm.markAllAsTouched();

      //if form is valid?
      if (!isValid) return;
      const formValue = this.productForm.value;

      const productLike: Partial<Product> = {

         //
         ...(formValue as any),
         tags: formValue.tags?.toLocaleLowerCase().split(',').map(tag => tag.trim()) ?? [],
      };


      if (this.product().id == 'new') {
         //create product 
         const product = await firstValueFrom(
            this.productService.createProduct(productLike, this.imagesFileList)
         );

         this.router.navigate(['/admin/products', product.id]);

         //this.productService.createProduct(productLike)
      } else {
         await firstValueFrom(
            this.productService.updateProduct(this.product().id, productLike, this.imagesFileList)
         );
      }

      this.wasSaved.set(true);
      setTimeout(() => {
         this.wasSaved.set(false);
      }, 3000);
   };


   onSizeClick(size: string) {
      const currentSizes = this.productForm.value.sizes ?? [];

      if (currentSizes.includes(size)) {
         currentSizes.splice(currentSizes.indexOf(size), 1);
      } else {
         currentSizes.push(size);
      }

      this.productForm.patchValue({ sizes: currentSizes })
   }


   //Show images in miniture
   onFilesChanged(event: Event) {
      const fileList = (event.target as HTMLInputElement).files;
      this.imagesFileList = fileList ?? undefined;

      const imagesUrl = Array.from(fileList ?? []).map((file) => URL.createObjectURL(file));

      this.tempImages.set(imagesUrl);

      console.log({ imagesUrl })

   }

   removeTempImage(image: string) {
      const updated = this.tempImages().filter(img => img !== image);
      this.tempImages.set(updated);
   }


}
