export function Footer() {
  return (
    <footer className="border-t py-4 bg-background/80 backdrop-blur-md sticky bottom-0 z-50">
      <div className="container mx-auto px-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Neco Box. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
