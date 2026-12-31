import { CustomPageRenderer } from "@/components/CustomPageRenderer";
import { getPublishedPage } from "@/lib/storage";

export async function PageSlot({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const customPage = await getPublishedPage(slug);

  if (!customPage) {
    return <>{children}</>;
  }

  if (customPage.overrideMode === "replace") {
    return <CustomPageRenderer page={customPage} />;
  }

  return (
    <>
      {children}
      <CustomPageRenderer page={customPage} />
    </>
  );
}
