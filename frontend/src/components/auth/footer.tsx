export default function Footer() {
  return (
    <footer className="flex items-center justify-between px-[8.5%] py-5.25 text-[10px] text-[#a1a9a4] max-[800px]:px-[7%] max-[800px]:py-4.5 max-[480px]:flex-col max-[480px]:gap-3">
      <span>© 2026 Northstar, Inc.</span>
      <div className="flex gap-4.5">
        <a className="hover:text-[#506b5b]!" href="#help">
          Help center
        </a>
        <a className="hover:text-[#506b5b]!" href="#privacy">
          Privacy
        </a>
        <a className="hover:text-[#506b5b]!" href="#terms">
          Terms
        </a>
      </div>
    </footer>
  );
}
