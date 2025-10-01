import { useEffect, useState } from "react";

export const CategoryPage = () => {
  const [category, setCategory] = useState([]);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/category`)
      .then(res => res.json())
      .then(data => {
        setCategory(data.category.recordset);
      })
  }, []);

  return (
    <div>
      <h1>Danh sách Danh mục</h1>
      <ul>
        {category.map(category => (
          <li key={category.CategoryID}>
            <b>{category.Title}</b> - {category.Description}
          </li>
        ))}
      </ul>
    </div>
  );
}