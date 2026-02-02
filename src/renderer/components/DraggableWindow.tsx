import './DraggableWindow.css';

interface DraggableWindowProps {
  children: React.ReactNode;
}

export function DraggableWindow({ children }: DraggableWindowProps) {
  return (
    <div className="draggable-window">
      {children}
    </div>
  );
}
