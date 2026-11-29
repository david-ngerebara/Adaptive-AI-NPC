import { handleOpponent } from '../server/opponent.js';

export default function opponent(req, res) {
  return handleOpponent(req, res, process.env);
}
