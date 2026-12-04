-- CreateTable
CREATE TABLE "OrdlePuzzle" (
    "id" TEXT NOT NULL,
    "word" TEXT NOT NULL,
    "pronunciation" TEXT,
    "partOfSpeech" TEXT,
    "gender" TEXT,
    "translation" TEXT NOT NULL,
    "hint" TEXT,
    "exampleNo" TEXT,
    "exampleSr" TEXT,
    "note" TEXT,
    "audioUrl" TEXT,
    "featuredOn" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrdlePuzzle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrdlePuzzle_featuredOn_key" ON "OrdlePuzzle"("featuredOn");
