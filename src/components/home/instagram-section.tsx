import { Heart } from "lucide-react";
import { InstagramIcon } from "@/components/common/brand-icons";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";
import { instagramPosts } from "@/data/collections";
import { SITE } from "@/lib/constants";

export function InstagramSection() {
  return (
    <section className="bg-ivory py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="On the gram"
          title={SITE.instagramHandle}
          description="Real styling, real celebrations. Tag us to be featured."
        />
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {instagramPosts.map((post, i) => (
            <li key={post.id}>
              <Reveal delay={i * 0.05}>
                <a
                  href={SITE.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram post: ${post.caption}`}
                  className="group relative block aspect-square overflow-hidden bg-sage/40"
                >
                  <ImageWithFallback
                    src={post.image}
                    alt={post.caption}
                    fill
                    sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-burgundy/70 p-3 text-center text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <InstagramIcon className="h-6 w-6" />
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      <Heart className="h-4 w-4 fill-white" /> {post.likes.toLocaleString("en-IN")}
                    </span>
                    <span className="line-clamp-2 text-xs text-white/85">{post.caption}</span>
                  </div>
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Button asChild variant="brand-outline" size="cta">
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
              <InstagramIcon className="h-4 w-4" /> Follow us
            </a>
          </Button>
        </div>
      </Container>
    </section>
  );
}
