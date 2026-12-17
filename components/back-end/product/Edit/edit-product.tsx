
"use client";

import { useState } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { FileUploader } from "@/components/ui/file-uploader";


// -----------------------------
// Product types
// -----------------------------

type GalleryImage = {
  id: number;
  src: string;
  alt?: string;
};

type ProductPrice = {
  id?: number;
  size: string;
  price: number;
};

type ProductType = {
  id: number;
  title: string;
  slug: string;
  image: string;
  ficher?: boolean;
  featured?: boolean;
  discount: number;
  discount_type: "percent" | "fixed";
  short_discreption?: string;
  short_description?: string;
  ditals?: string;
  details?: string;
  product_images?: GalleryImage[];
  product_prices?: ProductPrice[];
};

const productSize = ["XS", "S", "M", "L", "XL", "XXL"];

// -----------------------------
// Update validation schema
// -----------------------------

const updateProductSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  image: z.instanceof(File).optional(),
  featured: z.boolean(),
  discount: z.number().min(0),
  discount_type: z.enum(["percent", "fixed"]),
  short_description: z.string().min(1, "Description is required"),
  details: z.string(),
  price_and_size: z.array(
    z.object({
      size: z.string().min(1),
      price: z.number().min(1),
    })
  ).min(1, "At least one price is required"),
  product_image_gallery: z.array(
    z.object({
      src: z.instanceof(File).optional(),
      alt: z.string(),
    })
  ),
});

type UpdateProductValues = z.infer<typeof updateProductSchema>;

// -----------------------------
// Component
// -----------------------------

export default function EditProductForm({
  product,
}: {
  product: ProductType;
}) {
  const router = useRouter();

  // Previous main image
  const [existingImage, setExistingImage] = useState(
    product.image
  );

  // Previous gallery images
  const [existingGallery, setExistingGallery] = useState(
    product.product_images ?? []
  );

  const form = useForm<UpdateProductValues>({
    resolver: zodResolver(updateProductSchema),
    defaultValues: {
      title: product.title,
      slug: product.slug,
      image: undefined,
      featured: product.ficher ?? product.featured ?? false,
      discount: Number(product.discount ?? 0),
      discount_type: product.discount_type ?? "percent",
      short_description:
        product.short_discreption ??
        product.short_description ??
        "",
      details: product.ditals ?? product.details ?? "",
      price_and_size: (product.product_prices ?? []).map((item) => ({
        size: item.size,
        price: Number(item.price),
      })),
      product_image_gallery: [],
    },
  });

  // Price field array
  const {
    fields: priceFields,
    append: appendPrice,
    remove: removePrice,
  } = useFieldArray({
    control: form.control,
    name: "price_and_size",
  });

  // New gallery field array
  const {
    fields: galleryFields,
    append: appendGallery,
    remove: removeGallery,
  } = useFieldArray({
    control: form.control,
    name: "product_image_gallery",
  });

  // -----------------------------
  // Remove existing gallery image
  // -----------------------------

  const removeExistingGallery = (id: number) => {
    setExistingGallery((prev) =>
      prev.filter((image) => image.id !== id)
    );
  };

  // -----------------------------
  // Submit update
  // -----------------------------

  const onSubmit = async (data: UpdateProductValues) => {
    try {
      const formData = new FormData();

      formData.append("id", String(product.id));
      formData.append("title", data.title);
      formData.append("slug", data.slug);
      formData.append(
        "featured",
        data.featured ? "true" : "false"
      );

      formData.append("discount", String(data.discount));
      formData.append("discount_type", data.discount_type);

      formData.append(
        "short_description",
        data.short_description
      );

      formData.append("details", data.details);

      // Existing main image URL
      formData.append("existing_image", existingImage);

      // New main image
      if (data.image) {
        formData.append("image", data.image);
      }

      // Existing gallery images
      formData.append(
        "existing_gallery",
        JSON.stringify(existingGallery)
      );

      // New gallery images
      data.product_image_gallery.forEach((item) => {
        if (item.src) {
          formData.append("product_image_gallery", item.src);
        }
      });

      // Price and size
      formData.append(
        "price_and_size",
        JSON.stringify(data.price_and_size)
      );



      const response = await fetch("/api/product", {
        method: "PATCH",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(
          result.message || "Product update failed"
        );
      }

      toast.success(result.message || "Product updated successfully");

      router.push("/back-end/products");
      router.refresh();

    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    }
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-6"
    >
      {/* Basic Information */}

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>
            Update your product information.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            {/* Title */}

            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Product Title</FieldLabel>
                  <Input
                    {...field}
                    placeholder="Enter product title"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Slug */}

            <Controller
              name="slug"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Product Slug</FieldLabel>
                  <Input
                    {...field}
                    placeholder="product-slug"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Main Image */}

            <Controller
              name="image"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Main Product Image</FieldLabel>

                  {existingImage && (
                    <div className="mb-3">
                      <p className="mb-2 text-sm font-medium">
                        Current Image
                      </p>
                      <img
                        src={existingImage}
                        alt="Current product"
                        className="h-32 w-32 rounded-md border object-cover"
                      />
                    </div>
                  )}

                  <FileUploader
                    value={field.value}
                    onChange={field.onChange}
                    maxSize={5 * 1024 * 1024}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Featured */}

            <Controller
              name="featured"
              control={form.control}
              render={({ field }) => (
                <Field orientation="horizontal">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <FieldLabel>Featured Product</FieldLabel>
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Existing Gallery */}

      <Card>
        <CardHeader>
          <CardTitle>Current Product Gallery</CardTitle>
          <CardDescription>
            Your previously uploaded images.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {existingGallery.map((image) => (
              <div key={image.id} className="relative">
                <img
                  src={image.src}
                  alt={image.alt || "Product image"}
                  className="h-32 w-full rounded-md border object-cover"
                />

                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute right-1 top-1"
                  onClick={() =>
                    removeExistingGallery(image.id)
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {existingGallery.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No existing gallery images.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Add New Gallery Images */}

      <Card>
        <CardHeader>
          <CardTitle>Add New Gallery Images</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {galleryFields.map((item, index) => (
            <div
              key={item.id}
              className="flex items-start gap-3"
            >
              <div className="flex-1">
                <Controller
                  name={`product_image_gallery.${index}.src`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>
                        New Gallery Image {index + 1}
                      </FieldLabel>

                      <FileUploader
                        value={field.value}
                        onChange={field.onChange}
                        maxSize={5 * 1024 * 1024}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={() => removeGallery(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              appendGallery({
                src: undefined,
                alt: "product image",
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Gallery Image
          </Button>
        </CardContent>
      </Card>

      {/* Size and Price */}

      <Card>
        <CardHeader>
          <CardTitle>Size & Pricing</CardTitle>
          <CardDescription>
            Update product sizes and prices.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {priceFields.map((item, index) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-4 rounded-md border p-4 sm:grid-cols-[1fr_1fr_auto]"
            >
              {/* Size */}

              <Controller
                name={`price_and_size.${index}.size`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Size</FieldLabel>

                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>

                      <SelectContent>
                        {productSize.map((size) => (
                          <SelectItem key={size} value={size}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* Price */}

              <Controller
                name={`price_and_size.${index}.price`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Price (৳)</FieldLabel>

                    <Input
                      type="number"
                      min="1"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value)
                        )
                      }
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="flex items-end">
                <Button
                  type="button"
                  variant="destructive"
                  disabled={priceFields.length === 1}
                  onClick={() => removePrice(index)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              appendPrice({
                size: "M",
                price: 0,
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Size & Price
          </Button>

          {form.formState.errors.price_and_size?.message && (
            <p className="text-sm text-destructive">
              {form.formState.errors.price_and_size.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Discount */}

      <Card>
        <CardHeader>
          <CardTitle>Discount Information</CardTitle>
        </CardHeader>

        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="discount"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Discount Value</FieldLabel>
                  <Input
                    type="number"
                    min="0"
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === ""
                          ? 0
                          : Number(e.target.value)
                      )
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="discount_type"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Discount Type</FieldLabel>

                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="percent">
                        Percentage (%)
                      </SelectItem>
                      <SelectItem value="fixed">
                        Fixed Amount (৳)
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Description */}

      <Card>
        <CardHeader>
          <CardTitle>Product Description</CardTitle>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <Controller
              name="short_description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Short Description</FieldLabel>
                  <Textarea {...field} rows={3} />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="details"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Product Details</FieldLabel>
                  <Textarea {...field} rows={6} />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Actions */}

      <Card>
        <CardFooter className="justify-end gap-3 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? "Updating..."
              : "Update Product"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
