import React, { useState, useEffect } from "react";
import "./index.css";

//Rus

//БЕЗ ПОДСКАЗОК:
//Создайте интерфейс для конвертации валют с загрузкой данных валют из API Frankfurter в state,
//  динамическим отображением options в select, обработкой выбранных валют, ввода суммы,
// расчётом конвертации через асинхронную функцию с try/catch/finally, отображением результата в UI,
//  проверкой, что сумма больше 0, и состояниями для загрузки и ошибок.

//C ПОДСКАЗКАМИ:
/*
// 1 - Получите массив всех валют из API Frankfurter и запишите его в state.
// 2 - Используя map, динамически создайте options внутри select.
// 3 - Получите значения выбранных валют из обоих select и запишите их в state fromCurrency и toCurrency.
// 4 - Создайте state для записи amount из input. Запишите данные из input в этот state.
// 5 - Создайте вторую асинхронную функцию для получения значения конвертации двух валют. Запишите результат конвертации в новый state - convertedAmount. Покажите результат в интерфейсе.
// 6 - Добавьте в обе функции блоки try/catch/finally. Создайте state для loading (true/false) и error ("Сообщение ошибки").
// 7 - Внедрите логику отображения загрузки и ошибок в интерфейсе.
// 8 - Добавьте проверку, чтобы amount был больше 0.
*/

//https://api.frankfurter.app/latest?amount=100&from=EUR&to=USD

const API_URL = "https://api.frankfurter.app/";

function App() {
  const [amount, setAmount] = useState(10); // строка для инпута
  const [currencyFrom, setCurrencyFrom] = useState("EUR");
  const [currencyTo, setCurrencyTo] = useState("USD");
  const [currencyList, setCurrencyList] = useState({});
  const [result, setResult] = useState(null); // новое состояние для ответа API
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  function showResultTrue() {
    setShow(true); // просто меняем состояние
  }

  function showResultFalse() {
    setShow(false); // просто меняем состояние
  }

  function sortKeys(obj) {
    const sortedKeys = Object.keys(obj).sort();

    const sortedObj = {};
    for (const key of sortedKeys) {
      sortedObj[key] = obj[key];
    }
    return sortedObj;
  }

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function getData() {
      try {
        setLoading(true);
        setError(null);
        // const response = await fetch(
        //   `${API_URL}latest?amount=${amount}&from=${currencyFrom}&to=${currencyTo}`,
        //   { signal }
        // );
        const responseRates = await fetch(
          `https://api.frankfurter.dev/v1/latest?base=${currencyFrom}`,
          {
            signal,
          }
        );
        const responseResult = await fetch(
          `https://api.frankfurter.dev/v1/latest?amount=${amount}&from=${currencyFrom}&to=${currencyTo}`,
          {
            signal,
          }
        );

        const dataRates = await responseRates.json();
        const dataResult = await responseResult.json();
        console.log(dataResult);
        console.log(dataRates);

        // if (amount <= 0) {

        if (dataRates.message) {
          setError(`Error: ${dataRates.message}`);
          setResult(null);
        } else if (dataResult.message) {
          setError(`Error: ${dataResult.message}`);
          setResult(null);
        } else {
          setError(null);
          setResult(dataResult.rates[currencyTo]); // сохраняем именно результат конвертации
          // Устанавливаем стейт ключи объекта в порядке возрастания чтобы красиво было
          const currList = {
            ...dataRates.rates,
            [dataRates.base]: 1, // вручную добавляем базовую валюту
          };
          const sortCurrList = sortKeys(currList);
          setCurrencyList(sortCurrList);
        }
      } catch (error) {
        setError(error.message);
        setResult(null);
      } finally {
        setLoading(false);
      }
    }
    getData();
    return () => controller.abort();
  }, [amount, currencyFrom, currencyTo]);

  return (
    <div className="app">
      <h1>Currency Exchange Calculator</h1>

      <div className="converter-container">
        <p className="error"></p>

        <div className="input-group">
          <input
            type="number"
            placeholder="Amount"
            className="input-field"
            value={amount}
            min="1"
            onChange={(e) => (
              setAmount(
                isNaN(e.target.value) || e.target.value <= 0
                  ? 1
                  : e.target.value
              ),
              showResultFalse()
            )}
          />
          <select
            className="dropdown"
            value={currencyFrom}
            onChange={(e) => (
              setCurrencyFrom(e.target.value), showResultFalse()
            )}
          >
            {/* {console.log(currencyList)} */}
            {Object.keys(currencyList).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <span className="arrow">→</span>
          <select
            className="dropdown"
            value={currencyTo}
            onChange={(e) => (setCurrencyTo(e.target.value), showResultFalse())}
          >
            {Object.keys(currencyList).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <button className="convert-button" onClick={showResultTrue}>
          Convert
        </button>
        {show && (
          <>
            {loading && <p className="loading">Converting...</p>}

            <p className="result">
              {error && <span style={{ color: "red" }}>{error}</span>}
              {result && !loading && !error && (
                <span>
                  {result > 0 && (
                    <>
                      {amount} {currencyFrom} = {result} {currencyTo}
                    </>
                  )}
                </span>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
