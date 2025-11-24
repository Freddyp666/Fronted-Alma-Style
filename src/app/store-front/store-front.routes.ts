import { Component } from "@angular/core";
import { StoreFrontLayoutComponent } from "./layouts/store-front-layout/store-front-layout.component";
import { HomePageComponent } from "./pages/home-page/home-page.component";
import { GenderPageComponent } from "./pages/gender-page/gender-page.component";
import { ProductPageComponent } from "./pages/product-page/product-page.component";
import { NotFoundPageComponent } from "./pages/not-found-page/not-found-page.component";

export const storeFrontRoutes = [


    {
        path: '',
        component: StoreFrontLayoutComponent,
        children: [
            {
                path: '',
                component: HomePageComponent

            },
            {
                path: 'gender/:gender',
                component: GenderPageComponent
            },
            {
                path: 'product/:idSlug',
                component: ProductPageComponent
            },

        ]
    },
    {

        path: '**',
        loadComponent: () => import('./pages/not-found-page/not-found-page.component').then(m => m.NotFoundPageComponent)

    }

];

export default storeFrontRoutes;