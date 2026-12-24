import EliteLeagueTable from "@/component/league/EliteLeagueTable";

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function EliteLeagueTablePage({ searchParams }: PageProps) {
  const { category } = await searchParams;
  const initialCategory =
    category === "highschool" ? "highschool" : "elementary";

  return (
    <div
      dir="rtl"
      className="max-w-5xl mx-auto px-4 sm:px-6 py-12 font-[iranBold] mt-16 md:mt-20 overflow-x-hidden"
    >
      <EliteLeagueTable
        backHref="/elite-league"
        initialCategory={initialCategory}
      />
    </div>
  );
}