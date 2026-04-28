const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const MAX_CONTRACT_SIZE = 5 * 1024 * 1024;

export async function parseImageFiles(files: File[], limit: number) {
  const validFiles = files.filter((file) => file.size > 0);

  if (validFiles.length > limit) {
    throw new Error(`Dozvoljeno je najviše ${limit} slika.`);
  }

  for (const file of validFiles) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Dozvoljene su samo slike.");
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("Jedna od slika je veća od 3MB.");
    }
  }

  return validFiles;
}

export async function parseContractFile(file: File | null) {
  if (!file || file.size === 0) {
    return null;
  }

  const isValidType =
    file.type === "application/pdf" || file.type.startsWith("image/");

  if (!isValidType) {
    throw new Error("Ugovor mora biti PDF ili slika.");
  }

  if (file.size > MAX_CONTRACT_SIZE) {
    throw new Error("Ugovor ne sme biti veći od 5MB.");
  }

  return file;
}
