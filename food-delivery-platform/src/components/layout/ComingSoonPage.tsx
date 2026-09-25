import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/StateMessage";

interface ComingSoonProps {
  title: string;
  description: string;
}

export function ComingSoonPage({ title, description }: ComingSoonProps) {
  return (
    <Container size="sm" className="py-16">
      <EmptyState title={title} description={description} />
    </Container>
  );
}
