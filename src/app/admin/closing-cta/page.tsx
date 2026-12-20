"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-warning";
import { ClosingCtaSchema } from "@/lib/validations/cms";
import { Loader2, ExternalLink, Save, Megaphone } from "lucide-react";

type ClosingCtaFormValues = z.infer<typeof ClosingCtaSchema>;

export default function ClosingCtaAdmin() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);

  const form = useForm<ClosingCtaFormValues>({
    resolver: zodResolver(ClosingCtaSchema),
    defaultValues: {
      heading: "",
      description: "",
      buttonText: "",
      buttonUrl: "",
      statusBadgeText: "",
      showStatusBadge: true,
      isPublished: true,
    },
  });

  const { isDirty, isSubmitting, errors } = form.formState;
  useUnsavedChangesWarning(isDirty);

  React.useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/admin/cms/closing-cta");
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load Closing CTA");
        }
        const d = json.data;
        form.reset({
          heading: d.heading || "",
          description: d.description || "",
          buttonText: d.buttonText || "",
          buttonUrl: d.buttonUrl || "",
          statusBadgeText: d.statusBadgeText || "",
          showStatusBadge: d.showStatusBadge !== false,
          isPublished: d.isPublished !== false,
        });
      } catch (err: any) {
        toast({
          variant: "destructive",
          title: "Failed to load Closing CTA",
          description: err.message,
        });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [form, toast]);

  const onSubmit = async (values: ClosingCtaFormValues) => {
    try {
      const res = await fetch("/api/admin/cms/closing-cta", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save Closing CTA");
      }
      form.reset(values);
      toast({
        title: "Closing CTA Saved",
        description: "Public call-to-action band has been revalidated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: err.message || "Failed to save Closing CTA.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-primary" />
            Closing CTA Band
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Conversion call-to-action banner displayed above testimonials before the footer.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && <span className="text-xs font-medium text-amber-500">Unsaved changes</span>}
          <Button variant="outline" size="sm" asChild className="gap-1.5 border-border">
            <Link href="/#cta" target="_blank">
              <ExternalLink className="w-4 h-4" />
              Live Preview
            </Link>
          </Button>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={isSubmitting}
            size="sm"
            className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">CTA Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="heading">Heading</Label>
              <Input id="heading" {...form.register("heading")} />
              {errors.heading && <p className="text-xs text-destructive">{errors.heading.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Supporting Text</Label>
              <Textarea id="description" rows={3} {...form.register("description")} />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="buttonText">Button Label</Label>
                <Input id="buttonText" {...form.register("buttonText")} />
                {errors.buttonText && <p className="text-xs text-destructive">{errors.buttonText.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="buttonUrl">Button Link</Label>
                <Input id="buttonUrl" {...form.register("buttonUrl")} />
                {errors.buttonUrl && <p className="text-xs text-destructive">{errors.buttonUrl.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="statusBadgeText">Availability Status Text</Label>
              <Input id="statusBadgeText" {...form.register("statusBadgeText")} placeholder="Taking on new projects" />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-secondary/10">
              <div>
                <Label htmlFor="showStatusBadge" className="text-sm font-medium">Show Availability Badge</Label>
                <p className="text-xs text-muted-foreground">Display the status pill above the CTA heading.</p>
              </div>
              <Switch
                id="showStatusBadge"
                checked={form.watch("showStatusBadge")}
                onCheckedChange={(v) => form.setValue("showStatusBadge", v, { shouldDirty: true })}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-secondary/10">
              <div>
                <Label htmlFor="isPublished" className="text-sm font-medium">Published</Label>
                <p className="text-xs text-muted-foreground">Control visibility on the home page.</p>
              </div>
              <Switch
                id="isPublished"
                checked={form.watch("isPublished")}
                onCheckedChange={(v) => form.setValue("isPublished", v, { shouldDirty: true })}
              />
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
