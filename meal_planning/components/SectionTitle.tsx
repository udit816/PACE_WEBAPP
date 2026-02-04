type Props = {
  children: React.ReactNode;
};

export default function SectionTitle({ children }: Props) {
  return (
    <h2 className="font-display text-xl text-[#1e2a24]">{children}</h2>
  );
}
