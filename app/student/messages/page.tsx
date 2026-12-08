import { StudentChat } from "@/components/chat/StudentChat";

export default function StudentMessagesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Student Messages</h1>
        <p className="text-xs text-muted-foreground">
          Connect 1-on-1 in real time with classmates at your school.
        </p>
      </div>
      <StudentChat />
    </div>
  );
}
