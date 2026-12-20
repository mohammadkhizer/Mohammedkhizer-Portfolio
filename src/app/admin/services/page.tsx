"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-warning";
import { ServiceSchema } from "@/lib/validations/cms";
import {
  Loader2,
  Plus,
  Trash2,
  ExternalLink,
  Layers,
  Pencil,
  ArrowUp,
  ArrowDown,
  X,
  GripVertical,
} from "lucide-react";

interface ServiceItem {
  _id?: string;
  id: string;
  title: string;
  shortDescription?: string;
  bullets: string[];
  timeline?: string;
  buttonText: string;
  buttonUrl: string;
  order: number;
  featured?: boolean;
  isPublished: boolean;
}

type ServiceFormValues = z.infer<typeof ServiceSchema>;

export default function ServicesAdmin() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [services, setServices] = React.useState<ServiceItem[]>([]);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editTargetId, setEditTargetId] = React.useState<string | null>(null);
  const [deleteCandidate, setDeleteCandidate] = React.useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(ServiceSchema),
    defaultValues: {
      title: "",
      shortDescription: "",
      bullets: ["Key deliverable 1"],
      timeline: "",
      buttonText: "Discuss your project",
      buttonUrl: "/contact",
      order: 0,
      featured: false,
      isPublished: true,
    },
  });

  const { isDirty, isSubmitting, errors } = form.formState;
  useUnsavedChangesWarning(isEditing && isDirty);
  const bullets = form.watch("bullets") || [];

  const loadData = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/cms/services");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load services");
      }
      setServices(json.data || []);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to load services",
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditTargetId(null);
    form.reset({
      title: "",
      shortDescription: "",
      bullets: ["Feature bullet 1", "Feature bullet 2"],
      timeline: "",
      buttonText: "Discuss your project",
      buttonUrl: "/contact",
      order: services.length + 1,
      featured: false,
      isPublished: true,
    });
    setIsEditing(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditTargetId(service._id || service.id);
    form.reset({
      id: service.id,
      title: service.title,
      shortDescription: service.shortDescription || "",
      bullets: service.bullets?.length ? service.bullets : [""],
      timeline: service.timeline || "",
      buttonText: service.buttonText || "Discuss your project",
      buttonUrl: service.buttonUrl || "/contact",
      order: service.order ?? 0,
      featured: !!service.featured,
      isPublished: service.isPublished !== false,
    });
    setIsEditing(true);
  };

  const onSubmit = async (values: ServiceFormValues) => {
    try {
      const url = editTargetId
        ? `/api/admin/cms/services/${encodeURIComponent(editTargetId)}`
        : "/api/admin/cms/services";
      const method = editTargetId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save service");
      }

      setIsEditing(false);
      await loadData();
      toast({
        title: editTargetId ? "Service Updated" : "Service Created",
        description: "Public services section has been revalidated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: err.message,
      });
    }
  };

  const handleTogglePublished = async (service: ServiceItem) => {
    const targetId = service._id || service.id;
    const prev = [...services];
    const nextVal = !service.isPublished;

    setServices((list) =>
      list.map((s) => ((s._id || s.id) === targetId ? { ...s, isPublished: nextVal } : s))
    );

    try {
      const res = await fetch(`/api/admin/cms/services/${encodeURIComponent(targetId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: nextVal }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update status");
      toast({ title: nextVal ? "Service Published" : "Service Unpublished" });
    } catch (err: any) {
      setServices(prev);
      toast({ variant: "destructive", title: "Update Failed", description: err.message });
    }
  };

  const handleReorder = async (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= services.length || fromIdx === toIdx) return;
    const prev = [...services];
    const next = [...services];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    const reindexed = next.map((item, i) => ({ ...item, order: i + 1 }));
    setServices(reindexed);

    try {
      const res = await fetch("/api/admin/cms/services/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reindexed.map((s) => s._id || s.id) }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Reorder failed");
      toast({ title: "Order Updated" });
    } catch (err: any) {
      setServices(prev);
      toast({ variant: "destructive", title: "Reorder Failed", description: err.message });
    }
  };

  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    const targetId = deleteCandidate._id || deleteCandidate.id;
    const prev = [...services];
    setDeleting(true);
    setServices((list) => list.filter((s) => (s._id || s.id) !== targetId));

    try {
      const res = await fetch(`/api/admin/cms/services/${encodeURIComponent(targetId)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Delete failed");
      toast({ title: "Service Deleted" });
      setDeleteCandidate(null);
    } catch (err: any) {
      setServices(prev);
      toast({ variant: "destructive", title: "Delete Failed", description: err.message });
    } finally {
      setDeleting(false);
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
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-primary" />
            Services &amp; Packages
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage service cards, deliverables, featured badge, and display order.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" asChild className="gap-1.5 border-border">
            <Link href="/#services" target="_blank">
              <ExternalLink className="w-4 h-4" />
              Live Preview
            </Link>
          </Button>
          <Button onClick={openCreateModal} size="sm" className="gap-1.5">
            <Plus className="w-4 h-4" />
            New Service
          </Button>
        </div>
      </div>

      {services.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-muted-foreground text-sm">No services found in database.</p>
            <Button onClick={openCreateModal} size="sm" variant="outline">
              Create your first service
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {services.map((service, idx) => (
            <Card
              key={service._id || service.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== idx) {
                  handleReorder(dragIndex, idx);
                }
                setDragIndex(null);
              }}
              className="border-border/60 hover:border-primary/40 transition-colors"
            >
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-grab mt-1 shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">#{service.order ?? idx + 1}</span>
                      <h3 className="font-bold text-base truncate">{service.title}</h3>
                      {service.featured && <Badge>Most Requested</Badge>}
                      <Badge variant={service.isPublished ? "default" : "secondary"}>
                        {service.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    {service.shortDescription && (
                      <p className="text-xs text-muted-foreground line-clamp-1">{service.shortDescription}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Switch
                    checked={service.isPublished !== false}
                    onCheckedChange={() => handleTogglePublished(service)}
                    aria-label={`Toggle ${service.title} published`}
                  />
                  <Button variant="ghost" size="icon" disabled={idx === 0} onClick={() => handleReorder(idx, idx - 1)}>
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" disabled={idx === services.length - 1} onClick={() => handleReorder(idx, idx + 1)}>
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => openEditModal(service)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteCandidate(service)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between border-b pb-3">
                <h2 className="text-lg font-bold">{editTargetId ? "Edit Service" : "Create Service"}</h2>
                <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" {...form.register("title")} />
                  {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="shortDescription">Description</Label>
                  <Textarea id="shortDescription" rows={2} {...form.register("shortDescription")} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Deliverable Bullets</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => form.setValue("bullets", [...bullets, ""], { shouldDirty: true })}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Bullet
                    </Button>
                  </div>
                  {bullets.map((b, i) => (
                    <div key={i} className="flex gap-2">
                      <Input
                        value={b}
                        onChange={(e) => {
                          const next = [...bullets];
                          next[i] = e.target.value;
                          form.setValue("bullets", next, { shouldDirty: true });
                        }}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={bullets.length <= 1}
                        onClick={() =>
                          form.setValue(
                            "bullets",
                            bullets.filter((_, idx) => idx !== i),
                            { shouldDirty: true }
                          )
                        }
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  {errors.bullets && <p className="text-xs text-destructive">{errors.bullets.message}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="timeline">Timeline (Optional)</Label>
                    <Input id="timeline" {...form.register("timeline")} placeholder="e.g. 2-4 weeks" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="buttonText">Button Label</Label>
                    <Input id="buttonText" {...form.register("buttonText")} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="buttonUrl">Button Link</Label>
                  <Input id="buttonUrl" {...form.register("buttonUrl")} />
                  {errors.buttonUrl && <p className="text-xs text-destructive">{errors.buttonUrl.message}</p>}
                </div>

                <div className="flex flex-wrap gap-6 pt-2">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.watch("featured")}
                      onCheckedChange={(v) => form.setValue("featured", v, { shouldDirty: true })}
                    />
                    <Label>Featured (&ldquo;Most Requested&rdquo;)</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.watch("isPublished")}
                      onCheckedChange={(v) => form.setValue("isPublished", v, { shouldDirty: true })}
                    />
                    <Label>Published</Label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    {editTargetId ? "Save Changes" : "Create Service"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <AlertDialog open={!!deleteCandidate} onOpenChange={(o) => !o && setDeleteCandidate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deleteCandidate?.title}&rdquo;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={deleting} className="bg-destructive text-destructive-foreground">
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
