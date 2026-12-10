import axios from "axios";

const fetchData = async <T>(route: string): Promise<T> => {
  const data = await axios.get<T>(route);

  return data.data;
};

export default fetchData;
