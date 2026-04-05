interface SystemMessageProps {
  content: string;
}

function SystemMessage({ content }: SystemMessageProps) {
  return (
    <div className="flex justify-center my-4" role="status">
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-600">
        <span className="text-gray-400">--</span>
        <span>{content}</span>
        <span className="text-gray-400">--</span>
      </div>
    </div>
  );
}

export { SystemMessage };
