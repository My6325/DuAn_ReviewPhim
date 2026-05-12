export default function StarRating({ value = 0 }) {
  return <span aria-label={`Rating ${value} out of 10`}>{Number(value).toFixed(1)} / 10</span>;
}
