import { Component, effect, inject, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '@products/service/products.service';
import { firstValueFrom, map, switchMap } from 'rxjs';
import { ProductCardComponent } from "@products/components/product-card/product-card.component";
import { PaginationComponent } from "@shared/pagination/pagination.compent";
import { PaginationService } from '@shared/pagination/pagination.service';

@Component({
	selector: 'app-gender-page',
	imports: [ProductCardComponent, PaginationComponent],
	templateUrl: './gender-page.component.html',
})
export class GenderPageComponent {

	//Inject
	route = inject(ActivatedRoute)
	productsService = inject(ProductsService);
	paginationService = inject(PaginationService)
	gender = toSignal(this.route.params.pipe(map(({ gender }) => gender)))


	// Resource que reacciona al cambio de género
	/*productsResource = resource({
		loader: () => firstValueFrom(
			this.productsService.getProducts({ gender: this.gender() })
		)
	});*/

	/*products = toSignal(
		this.route.params.pipe(
			map(params => params['gender']),
			switchMap(gender => this.productsService.getProducts({ gender }))
		)
	);*/

	productsResource = resource({
		loader: async () => {
			const gender = this.gender();
			const page = this.paginationService.currentPage();
			const response = await firstValueFrom(
				this.productsService.getProducts({
					gender,
					offset: (page - 1) * 9
				})
			);
			return response;
		}
	});


	constructor() {
		effect(() => {
			this.gender();
			this.paginationService.currentPage()
			this.productsResource.reload();
		})
	}

}
