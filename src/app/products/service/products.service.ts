import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product.interface';
import { catchError, delay, forkJoin, map, Observable, of, pipe, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

const BASE_URL = environment.baseUrl;


interface Options {
    limit?: number;
    offset?: number;
    gender?: string;
}

const emptyProduct: Product = {
    id: 'new',
    title: '',
    price: 0,
    description: '',
    slug: '',
    stock: 0,
    sizes: [],
    gender: Gender.Men,
    tags: [],
    images: [],
    user: {} as User
}
@Injectable({ providedIn: 'root' })
export class ProductsService {
    private http = inject(HttpClient);
    private productsCache = new Map<string, ProductsResponse>();
    private individualProductCache = new Map<string, Product>();


    getProducts(options: Options): Observable<ProductsResponse> {
        const { limit = 9, offset = 0, gender = '' } = options;
        const key = `${limit}-${offset}-${gender}`;
        if (this.productsCache.has(key)) {
            return of(this.productsCache.get(key)!)
        }

        return this.http.get<ProductsResponse>(`${BASE_URL}/products`, {
            params: {
                limit,
                offset,
                gender
            }
        })
            .pipe(
                tap((resp) => console.log(resp)),
                tap((resp) => this.productsCache.set(key, resp))
            );

    }

    //get by Id
    getProductByIdSlug(idSlug: string): Observable<Product> {
        if (this.individualProductCache.has(idSlug)) {
            return of(this.individualProductCache.get(idSlug)!)
        }

        return this.http.get<Product>(`${BASE_URL}/products/${idSlug}`)
            .pipe(
                delay(2000),
                tap((product) => this.individualProductCache.set(idSlug, product))
            )
    }


    //get by Id
    getProductById(id: string): Observable<Product> {

        if (id == 'new') {
            return of(emptyProduct)
        }

        if (this.individualProductCache.has(id)) {
            return of(this.individualProductCache.get(id)!)
        }

        return this.http.get<Product>(`${BASE_URL}/products/${id}`)
            .pipe(
                delay(1000),
                tap((product) => this.individualProductCache.set(id, product))
            )
    }

    updateProduct(id: string, productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
        const currentImages = productLike.images ?? [];

        return this.uploadImages(imageFileList)
            .pipe(
                map(imagesNames => ({
                    ...productLike,
                    images: [...currentImages, ...imagesNames]
                })),
                switchMap((updatedProduct) => this.http.patch<Product>(`${BASE_URL}/products/${id}`, updatedProduct)),
                tap((product) => this.updateProductCatche(product))
            )

        /*return this.http.patch<Product>(`${BASE_URL}/products/${id}`, productLike)
            .pipe(
                tap((product) => this.updateProductCatche(product))
            )*/
    };

    //Create Product
    createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
        const currentImages = productLike.images ?? [];
        return this.uploadImages(imageFileList)
            .pipe(
                map(imagesNames => ({
                    ...productLike,
                    images: [...currentImages, ...imagesNames]
                })),
                switchMap((updatedProduct) => this.http.post<Product>(`${BASE_URL}/products`, updatedProduct)),
                tap((product) => this.updateProductCatche(product))
            )
    };

    updateProductCatche(product: Product) {
        const productId = product.id

        this.individualProductCache.set(productId, product);

        this.productsCache.forEach(productsResponse => {
            productsResponse.products = productsResponse.products.map(
                (currentProduct) => currentProduct.id == productId ? product : currentProduct
            )
        })
    }

    //Take a screenshot of fileList and upload it.
    uploadImages(images?: FileList): Observable<string[]> {

        if (!images) return of([]);

        const uploadObservables = Array.from(images).map((imageFile) => this.uploadImage(imageFile));

        return forkJoin(uploadObservables).pipe(
            tap((images) => console.log({ images }))
        )


    }

    uploadImage(imageFile: File): Observable<string> {

        const formData = new FormData();

        formData.append('file', imageFile)

        return this.http.post<{ fileName: string }>(`${BASE_URL}/files/product`, formData)
            .pipe(
                map((resp) => resp.fileName)
            )

    }


    //Dele

    deleteProduct(id: string): Observable<Boolean> {

        //Delete from cache
        if (this.individualProductCache.has(id)) {
            this.individualProductCache.delete(id);
        }

        return this.http.delete(`${BASE_URL}/products/${id}`)
            .pipe(
                map(() => true),
                catchError((error) => {
                    return of(false)
                })
            );
    }



    /*getProductByIdSlug(idSlug: string): Observable<Product> {
        if (this.individualProductCache.has(idSlug)) {
            return of(this.individualProductCache.get(idSlug)!)
        }

        return this.http.get<Product>(`${BASE_URL}/products/${idSlug}`)
            .pipe(
                delay(2000),
                tap((product) => this.individualProductCache.set(idSlug, product))
            )
    }*/







}