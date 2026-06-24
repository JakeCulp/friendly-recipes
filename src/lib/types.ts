export type Recipe = {
  id: string;
  title: string;
  body: string;
  image_url: string | null;
  submitted_by: string;
  canvas_x: number;
  canvas_y: number;
  created_at: string;
};
