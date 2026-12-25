import { Link } from "@tanstack/react-router";
import camera from "@/assets/hero/camera.webp";
import headphones from "@/assets/hero/headphones.webp";
import scarfBlocks from "@/assets/hero/scarf2.webp";
import scarfFloral from "@/assets/hero/scarf.webp";
import sneaker from "@/assets/hero/sneaker.webp";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Cut-outs of real catalogue products. Each one links to its product page. */
const PIECES = [
  {
    id: "6408de536406cd15828e8f10",
    label: "Sony WH-CH510 headphones",
    src: headphones,
    size: [433, 677],
    className: "top-[-7%] right-[3%] w-[31%] rotate-[8deg] hover:rotate-[4deg]",
  },
  {
    id: "6428eb43dc1175abc65ca0b3",
    label: "Printed shawl in pink and blue",
    src: scarfFloral,
    size: [535, 498],
    className:
      "top-[17%] left-[25%] w-[47%] rotate-[-7deg] hover:rotate-[-3deg]",
  },
  {
    id: "6408e43a6406cd15828e8f22",
    label: "Canon EOS M50 Mark II camera",
    src: camera,
    size: [800, 578],
    className: "top-[5%] left-0 w-[31%] rotate-[-9deg] hover:rotate-[-5deg]",
  },
  {
    id: "6428c6a9dc1175abc65ca01f",
    label: "Adidas Hoops 3.0 sneakers",
    src: sneaker,
    size: [544, 228],
    className:
      "right-[-1%] bottom-[9%] w-[50%] rotate-[-14deg] hover:rotate-[-10deg]",
  },
  {
    id: "6428ead5dc1175abc65ca0ad",
    label: "Printed shawl in orange and teal",
    src: scarfBlocks,
    size: [516, 491],
    className:
      "bottom-[1%] left-[3%] w-[33%] rotate-[11deg] hover:rotate-[7deg]",
  },
] as const;

function HeroComponent() {
  return (
    <section className="overflow-hidden bg-lilac">
      <div className="wrap grid items-center gap-6 pt-8 pb-10 lg:min-h-[min(80svh,50rem)] lg:grid-cols-[1fr_1.15fr] lg:py-8">
        <div className="relative z-10 order-2 lg:order-1">
          <h1 className="text-[clamp(2.9rem,6.6vw,7rem)] display leading-[0.92]">
            From scarves to screens
          </h1>
          <p className="mt-6 max-w-md text-lg leading-snug lg:text-xl">
            Printed shawls, everyday knitwear, running shoes, cameras and
            laptops. One shop, one bag.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/products" search={{}}>
                Shop everything
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/products" search={{ sale: true }}>
                See the sale
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative order-1 mx-auto aspect-[1.08] w-full max-w-[46rem] lg:order-2">
          {PIECES.map(({ id, label, src, size, className }) => (
            <Link
              key={id}
              to="/products/$productId"
              params={{ productId: id }}
              aria-label={label}
              className={cn(
                "absolute transition-[rotate,scale] duration-500 ease-out-soft hover:z-10 hover:scale-[1.04]",
                className,
              )}
            >
              <img
                src={src}
                alt=""
                width={size[0]}
                height={size[1]}
                fetchPriority="high"
                className="h-auto w-full"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HeroComponent;
