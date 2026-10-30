"use client";

import { useEffect, useState } from "react";

type Email = {
  id: number;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  category: string;
};

export default function Home() {
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);

  // --------------------------------
  // Get emails from FastAPI
  // --------------------------------

  useEffect(() => {
    fetch("http://localhost:8000/emails")
      .then((response) => response.json())
      .then((data) => {
        setEmails(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching emails:", error);
        setLoading(false);
      });
  }, []);

  // --------------------------------
  // AI Summarize
  // --------------------------------

  const handleSummarize = async () => {
    if (!selectedEmail) return;

    setSummarizing(true);
    setSummary("");

    try {
      const response = await fetch("http://localhost:8000/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: selectedEmail.subject,
          content: selectedEmail.preview,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to summarize email");
      }

      const data = await response.json();

      setSummary(data.summary);
    } catch (error) {
      console.error("Summarization error:", error);
      setSummary("Unable to summarize the email.");
    }

    setSummarizing(false);
  };

  // --------------------------------
  // Select email
  // --------------------------------

  const handleSelectEmail = (email: Email) => {
    setSelectedEmail(email);
    setSummary("");
  };

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900">

      {/* ================================= */}
      {/* SIDEBAR */}
      {/* ================================= */}

      <aside className="w-64 bg-white border-r p-5">

        <h1 className="text-2xl font-bold text-blue-600 mb-8">
          Inbox 2.0
        </h1>

        <button className="w-full bg-blue-600 text-white rounded-lg py-3 mb-6 hover:bg-blue-700">
          + Compose
        </button>

        <nav className="space-y-2">

          <div className="bg-blue-50 text-blue-600 rounded-lg p-3 font-medium">
            📥 Inbox

            <span className="float-right">
              {emails.length}
            </span>
          </div>

          <div className="p-3 hover:bg-gray-100 rounded-lg cursor-pointer">
            ⭐ Starred
          </div>

          <div className="p-3 hover:bg-gray-100 rounded-lg cursor-pointer">
            📤 Sent
          </div>

          <div className="p-3 hover:bg-gray-100 rounded-lg cursor-pointer">
            📝 Drafts
          </div>

          <div className="p-3 hover:bg-gray-100 rounded-lg cursor-pointer">
            🗑️ Trash
          </div>

        </nav>

      </aside>


      {/* ================================= */}
      {/* MAIN CONTENT */}
      {/* ================================= */}

      <main className="flex-1 flex flex-col">

        {/* ================================= */}
        {/* HEADER */}
        {/* ================================= */}

        <header className="bg-white border-b p-5 flex justify-between items-center">

          <div>

            <h2 className="text-xl font-semibold">
              Inbox
            </h2>

            <p className="text-sm text-gray-500">
              Your intelligent email workspace
            </p>

          </div>

          <input
            type="text"
            placeholder="Search emails..."
            className="border rounded-lg px-4 py-2 w-72 outline-none focus:ring-2 focus:ring-blue-400"
          />

        </header>


        {/* ================================= */}
        {/* EMAIL AREA */}
        {/* ================================= */}

        <div className="flex flex-1 overflow-hidden">


          {/* ================================= */}
          {/* EMAIL LIST */}
          {/* ================================= */}

          <section className="w-1/2 bg-white border-r overflow-y-auto">

            {loading ? (

              <div className="p-6 text-gray-500">
                Loading emails...
              </div>

            ) : emails.length === 0 ? (

              <div className="p-6 text-gray-500">
                No emails found.
              </div>

            ) : (

              emails.map((email) => (

                <div
                  key={email.id}
                  onClick={() => handleSelectEmail(email)}
                  className={`p-5 border-b hover:bg-gray-50 cursor-pointer ${
                    selectedEmail?.id === email.id
                      ? "bg-blue-50"
                      : ""
                  }`}
                >

                  <div className="flex justify-between">

                    <h3 className="font-semibold">
                      {email.sender}
                    </h3>

                    <span className="text-xs text-gray-400">
                      {email.time || "Today"}
                    </span>

                  </div>

                  <p className="font-medium mt-1">
                    {email.subject}
                  </p>

                  <p className="text-sm text-gray-500 mt-1 truncate">
                    {email.preview || "No preview available"}
                  </p>

                  <span className="inline-block mt-3 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                    {email.category}
                  </span>

                </div>

              ))

            )}

          </section>


          {/* ================================= */}
          {/* EMAIL PREVIEW */}
          {/* ================================= */}

          <section className="flex-1 bg-gray-50 p-8 overflow-y-auto">

            {selectedEmail ? (

              <div className="bg-white rounded-xl shadow-sm p-7">

                {/* EMAIL HEADER */}

                <div className="flex justify-between">

                  <div>

                    <h2 className="text-2xl font-bold">
                      {selectedEmail.subject}
                    </h2>

                    <p className="text-gray-500 mt-2">
                      From: {selectedEmail.sender}
                    </p>

                  </div>

                  <span className="text-sm text-gray-400">
                    {selectedEmail.time || "Today"}
                  </span>

                </div>


                <hr className="my-6" />


                {/* EMAIL CONTENT */}

                <div className="text-gray-700 leading-7">

                  <p>
                    Hi,
                  </p>

                  <br />

                  <p>
                    {selectedEmail.preview}
                  </p>

                  <br />

                  <p>
                    This is a sample email inside Inbox 2.0.
                  </p>

                </div>


                {/* ================================= */}
                {/* AI BUTTONS */}
                {/* ================================= */}

                <div className="flex gap-3 mt-8">

                  <button
                    onClick={handleSummarize}
                    disabled={summarizing}
                    className="bg-purple-600 text-white px-5 py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50"
                  >

                    {summarizing
                      ? "✨ Summarizing..."
                      : "✨ AI Summarize"}

                  </button>


                  <button
                    className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                  >

                    🤖 Generate Reply

                  </button>

                </div>


                {/* ================================= */}
                {/* AI SUMMARY */}
                {/* ================================= */}

                {summary && (

                  <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-5">

                    <h3 className="font-semibold text-purple-700 mb-2">
                      ✨ AI Summary
                    </h3>

                    <p className="text-gray-700">
                      {summary}
                    </p>

                  </div>

                )}

              </div>

            ) : (

              /* ================================= */
              /* NO EMAIL SELECTED */
              /* ================================= */

              <div className="h-full flex items-center justify-center">

                <div className="text-center">

                  <div className="text-5xl mb-4">
                    📬
                  </div>

                  <h2 className="text-xl font-semibold">
                    Select an email
                  </h2>

                  <p className="text-gray-500 mt-2">
                    Choose an email to view its contents.
                  </p>

                </div>

              </div>

            )}

          </section>

        </div>

      </main>

    </div>
  );
}