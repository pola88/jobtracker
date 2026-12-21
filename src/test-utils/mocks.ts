/**
 * Asserts that no mocked function of a module was called. Pass the namespace
 * import of a module mocked with `jest.mock`.
 */
export const expectModuleNotCalled = (mockedModule: object) => {
  // The namespace import also holds the interop `default`, which isn't a mock.
  const mocks = Object.values(mockedModule).filter(jest.isMockFunction);

  expect(mocks).not.toHaveLength(0);
  mocks.forEach((mock) => expect(mock).not.toHaveBeenCalled());
};
