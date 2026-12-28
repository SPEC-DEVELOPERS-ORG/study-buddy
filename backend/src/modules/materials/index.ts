import { HttpError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import type { MaterialType } from "../../types";

export async function getOwnedMaterial(
  userId: string,
  materialId: string,
): Promise<{
  id: string;
  title: string;
  type: MaterialType;
  content: string;
  subjectId: string;
}> {
  const material = await prisma.material.findFirst({
    where: {
      id: materialId,
      ownerId: userId,
    },
    select: {
      id: true,
      title: true,
      type: true,
      content: true,
      subjectId: true,
    },
  });

  if (!material) {
    throw new HttpError(404, "NOT_FOUND", "Material not found");
  }

  return material;
}
