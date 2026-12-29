import { PageAdmin } from "@/components/admin/PageAdmin";
import { Container } from "@/components/ui/Container";

export default function Chargement() {
  return (
    <PageAdmin titre="Un instant">
      <Container className="grid gap-5 pt-14 pb-28 lg:grid-cols-2 lg:pt-24">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-44 animate-pulse bg-white" />
        ))}
      </Container>
    </PageAdmin>
  );
}
