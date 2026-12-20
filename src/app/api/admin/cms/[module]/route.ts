import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import HomeHero from '@/models/HomeHero';
import AboutHero from '@/models/AboutHero';
import Service from '@/models/Service';
import HowIWork from '@/models/HowIWork';
import ClosingCta from '@/models/ClosingCta';
import Testimonial from '@/models/Testimonial';
import Project from '@/models/Project';
import SiteSettings from '@/models/SiteSettings';
import {
  DEFAULT_HOME_HERO,
  DEFAULT_ABOUT_HERO,
  DEFAULT_SERVICES,
  DEFAULT_HOW_I_WORK,
  DEFAULT_CLOSING_CTA,
  DEFAULT_TESTIMONIALS,
  DEFAULT_SITE_SETTINGS,
} from '@/lib/cms';
import { requireAdminApi, jsonSuccess, jsonError, handleCmsApiError } from '@/lib/cms-api';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { module: mod } = await params;
    await dbConnect();

    switch (mod) {
      case 'home-hero': {
        const doc = await HomeHero.findOne().lean();
        return jsonSuccess(doc || DEFAULT_HOME_HERO);
      }
      case 'about-hero': {
        const doc = await AboutHero.findOne().lean();
        return jsonSuccess(doc || DEFAULT_ABOUT_HERO);
      }
      case 'services': {
        const docs = await Service.find().sort({ order: 1, createdAt: 1 }).lean();
        return jsonSuccess(docs.length ? docs : DEFAULT_SERVICES);
      }
      case 'how-i-work': {
        const doc = await HowIWork.findOne().lean();
        return jsonSuccess(doc || DEFAULT_HOW_I_WORK);
      }
      case 'closing-cta': {
        const doc = await ClosingCta.findOne().lean();
        return jsonSuccess(doc || DEFAULT_CLOSING_CTA);
      }
      case 'testimonials': {
        const docs = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
        return jsonSuccess(docs.length ? docs : DEFAULT_TESTIMONIALS);
      }
      case 'projects': {
        const docs = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
        return jsonSuccess(docs);
      }
      case 'site-settings': {
        const doc = await SiteSettings.findOne().lean();
        return jsonSuccess(doc || DEFAULT_SITE_SETTINGS);
      }
      default:
        return jsonError('Unknown CMS module', 404);
    }
  } catch (err) {
    return handleCmsApiError(err);
  }
}
